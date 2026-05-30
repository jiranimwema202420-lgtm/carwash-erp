import { NextResponse } from "next/server";
import { queryDocsByConstraint, updateDocById, addDocToCol } from "@/lib/firebase/firestore";
import { where } from "firebase/firestore";
import { Payment, Booking } from "@/types/models";
import { verifyCallbackSignature } from "@/lib/mpesa/services";

interface CallbackItem {
  Name: string;
  Value?: unknown;
}

export async function POST(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const signature = searchParams.get("signature");

    const payload = await request.json();
    console.log("[M-Pesa Callback] Received callback webhook payload:", JSON.stringify(payload));

    const callbackData = payload.Body?.stkCallback;
    if (!callbackData) {
      return NextResponse.json({ error: "Invalid callback payload structures." }, { status: 400 });
    }

    const { CheckoutRequestID, ResultCode, ResultDesc } = callbackData;
    console.log(`[M-Pesa Callback] Processing CheckoutRequestID: ${CheckoutRequestID}, ResultCode: ${ResultCode}`);

    // Query pending payment record matching active CheckoutRequestID
    // Fetch regardless of status so we can check idempotency on success/failed payments
    const matchingPayments = await queryDocsByConstraint<Payment>(
      "payments",
      where("transactionId", "==", CheckoutRequestID)
    );

    if (matchingPayments.length === 0) {
      console.warn(`[M-Pesa Callback] Mismatch CheckoutRequestID ${CheckoutRequestID}. Payment not found.`);
      // Return accepted to avoid Safaricom re-delivery loops
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback parsed successfully, payment record missing." });
    }

    const paymentDoc = matchingPayments[0];

    // 1. SECURE WEBHOOK SIGNATURE VALIDATION
    // (Only bypassed for simulated Sandbox mock checkouts)
    const isSandbox = CheckoutRequestID.startsWith("ws_CO_Sandbox_");
    if (!isSandbox) {
      if (!signature) {
        console.error(`[M-Pesa Callback] Rejected webhook: Missing secure callback signature.`);
        return NextResponse.json({ error: "Missing required signature parameter." }, { status: 401 });
      }
      const isValid = verifyCallbackSignature(
        paymentDoc.bookingId,
        paymentDoc.amount,
        paymentDoc.userId,
        signature
      );
      if (!isValid) {
        console.error(`[M-Pesa Callback] Rejected webhook: Invalid callback signature detected.`);
        return NextResponse.json({ error: "Invalid cryptographic signature." }, { status: 401 });
      }
      console.log(`[M-Pesa Callback] Webhook signature verified successfully.`);
    } else {
      console.log(`[M-Pesa Callback] Webhook signature verification bypassed for sandbox simulation.`);
    }

    // 2. CALLBACK IDEMPOTENCY / DUPLICATE CALLBACK PREVENTION
    if (paymentDoc.status !== "pending") {
      console.log(`[M-Pesa Callback] Idempotency hit: Payment ${paymentDoc.id} has already been processed with status: ${paymentDoc.status}. Skipping.`);
      return NextResponse.json({
        ResultCode: 0,
        ResultDesc: `Callback already processed successfully. Current status: ${paymentDoc.status}`
      });
    }

    // 3. PAYMENT FAILED / CANCELLED BY CLIENT
    if (ResultCode !== 0) {
      console.log(`[M-Pesa Callback] Transaction failed: ${ResultDesc}`);
      
      // Update payment doc status
      await updateDocById("payments", paymentDoc.id, {
        status: "failed",
        gatewayResponse: ResultDesc
      });

      // Rollback booking status to cancelled
      await updateDocById("bookings", paymentDoc.bookingId, {
        status: "cancelled"
      });

      // Write Structured Transaction Audit Log
      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId: paymentDoc.id,
        bookingId: paymentDoc.bookingId,
        action: "callback_processed",
        previousStatus: "pending",
        newStatus: "failed",
        details: { ResultCode, ResultDesc },
        timestamp: new Date().toISOString()
      });

      return NextResponse.json({ ResultCode: 0, ResultDesc: "Callback accepted. Marked payment as failed." });
    }

    // 4. PAYMENT SUCCESSFUL
    const metadata = callbackData.CallbackMetadata?.Item as CallbackItem[] | undefined;
    let mpesaReceiptNumber = "";
    let amountPaid = paymentDoc.amount;

    if (metadata && Array.isArray(metadata)) {
      const receiptItem = metadata.find((item) => item.Name === "MpesaReceiptNumber");
      if (receiptItem && receiptItem.Value) {
        mpesaReceiptNumber = String(receiptItem.Value);
      }
      const amountItem = metadata.find((item) => item.Name === "Amount");
      if (amountItem && amountItem.Value) {
        amountPaid = Number(amountItem.Value);
      }
    }

    if (!mpesaReceiptNumber) {
      // Fallback checkout tag receipt if missing in metadata sandbox
      mpesaReceiptNumber = `RCV_${CheckoutRequestID.slice(-6).toUpperCase()}`;
    }

    console.log(`[M-Pesa Callback] Payment Success! Receipt: ${mpesaReceiptNumber}, Amount: ${amountPaid}`);

    // Update payment record to success in Firestore
    await updateDocById<Payment>("payments", paymentDoc.id, {
      status: "success",
      transactionId: mpesaReceiptNumber, // Overwrite checkoutRequest ID with actual Safaricom receipt
      gatewayResponse: "Success"
    });

    // Sync status and confirm linked Booking document
    await updateDocById<Booking>("bookings", paymentDoc.bookingId, {
      status: "scheduled" // Status is now fully confirmed/scheduled and paid!
    });

    // Write Structured Transaction Audit Log
    await addDocToCol<Record<string, unknown>>("payment_logs", {
      paymentId: paymentDoc.id,
      bookingId: paymentDoc.bookingId,
      action: "callback_processed",
      previousStatus: "pending",
      newStatus: "success",
      details: { mpesaReceiptNumber, amountPaid, ResultCode, ResultDesc },
      timestamp: new Date().toISOString()
    });

    // Safaricom Daraja requires this exact JSON response
    return NextResponse.json({
      ResultCode: 0,
      ResultDesc: "Callback accepted and database records successfully synchronized."
    });

  } catch (err: unknown) {
    console.error("[M-Pesa Callback] Callback Route exception error:", err);
    // Return standard success to Safaricom to prevent flooding the server with repeat attempts
    return NextResponse.json({
      ResultCode: 1,
      ResultDesc: "Callback processing failed internally."
    });
  }
}
