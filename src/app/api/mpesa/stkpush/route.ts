import { NextResponse } from "next/server";
import { generateMpesaToken, generatePassword, checkLiveCredentials, generateCallbackSignature } from "@/lib/mpesa/services";
import { addDocToCol, queryDocsByConstraint } from "@/lib/firebase/firestore";
import { Payment } from "@/types/models";
import { rateLimit } from "@/lib/security/rateLimiter";
import { where } from "firebase/firestore";

export async function POST(request: Request) {
  try {
    // 1. IP-Based Sliding Window Rate Limiting (Prevent Daraja push flood spam)
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "127.0.0.1";
    const limitCheck = rateLimit(ip, 5, 60 * 1000); // 5 requests per minute limit
    if (!limitCheck.success) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please try again in a minute." },
        { 
          status: 429,
          headers: {
            "Retry-After": String(limitCheck.reset),
            "X-RateLimit-Limit": String(limitCheck.limit),
            "X-RateLimit-Remaining": String(limitCheck.remaining),
            "X-RateLimit-Reset": String(limitCheck.reset)
          }
        }
      );
    }

    const body = await request.json();
    const { amount, bookingId, userId } = body;
    let { phoneNumber } = body;

    // 2. Strict Input Schema and Range Boundary Validation
    if (!phoneNumber || amount === undefined || amount === null || !bookingId || !userId) {
      return NextResponse.json(
        { error: "Missing required checkout parameters: phoneNumber, amount, bookingId, userId." },
        { status: 400 }
      );
    }

    const cleanAmount = Number(amount);
    if (isNaN(cleanAmount) || cleanAmount <= 0 || cleanAmount > 100000) {
      return NextResponse.json(
        { error: "Invalid payment amount boundary (must be between 1 and 100,000 KES)." },
        { status: 400 }
      );
    }

    if (typeof bookingId !== "string" || bookingId.length < 3 || bookingId.length > 50) {
      return NextResponse.json({ error: "Malformed booking correlation identifier." }, { status: 400 });
    }

    if (typeof userId !== "string" || userId.length < 3 || userId.length > 50) {
      return NextResponse.json({ error: "Malformed customer account identifier." }, { status: 400 });
    }

    if (typeof phoneNumber !== "string" || phoneNumber.length < 9) {
      return NextResponse.json({ error: "Malformed cellular dialing contact." }, { status: 400 });
    }

    // Format phone: strip spaces and convert 07... or +2547... to Safaricom standard 2547...
    phoneNumber = phoneNumber.replace(/\s+/g, "").replace(/^\+/, "");
    if (phoneNumber.startsWith("0")) {
      phoneNumber = `254${phoneNumber.substring(1)}`;
    } else if (phoneNumber.startsWith("7")) {
      phoneNumber = `254${phoneNumber}`;
    }

    const mpesaAmount = Math.round(Number(amount));

    // Double-Submit / Double-STK Prompt Prevention
    const existingPayments = await queryDocsByConstraint<Payment>(
      "payments",
      where("bookingId", "==", bookingId),
      where("status", "==", "pending")
    );

    if (existingPayments.length > 0) {
      const oldestPending = existingPayments[0];
      const elapsedMs = new Date().getTime() - new Date(oldestPending.createdAt).getTime();
      if (elapsedMs < 5 * 60 * 1000) {
        console.log(`[STK Push] Found active pending payment for booking ${bookingId}. Re-routing client...`);
        return NextResponse.json({
          success: true,
          duplicate: true,
          checkoutRequestId: oldestPending.transactionId,
          paymentId: oldestPending.id,
          message: "An active checkout prompt is already running. Please check your phone."
        });
      }
    }

    // 1. DEVELOPER SANDBOX SIMULATION FALLBACK
    if (!checkLiveCredentials()) {
      console.log(`[M-Pesa Sandbox] Initiating mock STK Push:`, { phoneNumber, mpesaAmount, bookingId });
      
      const mockCheckoutId = `ws_CO_Sandbox_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      // Save Pending simulation payment to Firestore
      const paymentObj: Omit<Payment, "id"> = {
        bookingId,
        userId,
        amount: mpesaAmount,
        phoneNumber,
        transactionId: mockCheckoutId, // Initially store CheckoutRequestID as tracking handle
        status: "pending",
        createdAt: new Date().toISOString()
      };
      
      const paymentDoc = await addDocToCol<Payment>("payments", paymentObj);

      return NextResponse.json({
        success: true,
        sandbox: true,
        checkoutRequestId: mockCheckoutId,
        paymentId: paymentDoc.id,
        message: "Developer Sandbox Mode active. Mock payment initialized successfully."
      });
    }

    // 2. LIVE SAFARICOM DARAJA INTEGRATION
    const token = await generateMpesaToken();
    const shortcode = process.env.MPESA_SHORTCODE || "";
    const passkey = process.env.MPESA_PASSKEY || "";
    const callbackUrl = process.env.MPESA_CALLBACK_URL || "";
    const isProduction = process.env.MPESA_ENVIRONMENT === "production";
    
    const baseUrl = isProduction 
      ? "https://api.safaricom.co.ke" 
      : "https://sandbox.safaricom.co.ke";

    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14); // Format: YYYYMMDDHHmmss
      
    const password = generatePassword(shortcode, passkey, timestamp);

    // Compute Webhook Signature
    const signature = generateCallbackSignature(bookingId, mpesaAmount, userId);
    const separator = callbackUrl.includes("?") ? "&" : "?";
    const callbackUrlWithSig = callbackUrl ? `${callbackUrl}${separator}signature=${signature}` : "";

    const stkPayload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: mpesaAmount,
      PartyA: phoneNumber,
      PartyB: shortcode,
      PhoneNumber: phoneNumber,
      CallBackURL: callbackUrlWithSig,
      AccountReference: `AutoGlow_${bookingId.slice(-4)}`,
      TransactionDesc: `AutoGlow Detailing Ticket ${bookingId.slice(-4)}`
    };

    console.log("[M-Pesa Daraja] Posting processrequest payload...");
    const response = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(stkPayload)
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Daraja API processrequest failed: ${errorText}`);
    }

    const mpesaResult = await response.json();
    
    if (mpesaResult.ResponseCode !== "0") {
      throw new Error(`Daraja transaction rejected: ${mpesaResult.ResponseDescription}`);
    }

    const checkoutRequestId = mpesaResult.CheckoutRequestID;

    // Save pending transaction record to Firestore payments
    const paymentObj: Omit<Payment, "id"> = {
      bookingId,
      userId,
      amount: mpesaAmount,
      phoneNumber,
      transactionId: checkoutRequestId, // Initially store CheckoutRequestID as tracking handle
      status: "pending",
      createdAt: new Date().toISOString()
    };
    
    const paymentDoc = await addDocToCol<Payment>("payments", paymentObj);

    return NextResponse.json({
      success: true,
      sandbox: false,
      checkoutRequestId,
      paymentId: paymentDoc.id,
      message: "STK push request sent successfully. Complete PIN entry."
    });

  } catch (err: unknown) {
    console.error("STK Push Route failure:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
