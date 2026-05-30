import { NextResponse } from "next/server";
import { getDocById, updateDocById, addDocToCol } from "@/lib/firebase/firestore";
import { generateMpesaToken, generatePassword, checkLiveCredentials } from "@/lib/mpesa/services";
import { Payment, PaymentStatus, Booking } from "@/types/models";
import { sendWhatsAppMessage } from "@/lib/notifications/whatsapp";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const paymentId = searchParams.get("paymentId");

    if (!paymentId) {
      return NextResponse.json({ error: "Missing required parameter paymentId." }, { status: 400 });
    }

    const payment = await getDocById<Payment>("payments", paymentId);
    if (!payment) {
      return NextResponse.json({ error: `Payment record ${paymentId} not found.` }, { status: 404 });
    }

    // 1. If already resolved, bypass query
    if (payment.status !== "pending") {
      return NextResponse.json({
        success: true,
        reconciled: false,
        status: payment.status,
        payment,
        message: `Payment is already resolved with status: ${payment.status}`
      });
    }

    // 2. DEVELOPER SANDBOX SIMULATOR RECONCILIATION
    if (!checkLiveCredentials() || payment.transactionId.startsWith("ws_CO_Sandbox_")) {
      console.log(`[M-Pesa Reconciliation] Simulating status query for mock transaction: ${payment.transactionId}`);
      
      const mockReceipt = `MPESA_${Math.random().toString(36).substr(2, 6).toUpperCase()}_SND`;
      
      // Update payment to success in Firestore
      await updateDocById<Payment>("payments", paymentId, {
        status: "success",
        transactionId: mockReceipt,
        gatewayResponse: "Reconciled via Sandbox Simulator"
      });

      // Confirm linked booking document
      await updateDocById("bookings", payment.bookingId, {
        status: "scheduled"
      });

      // Dispatch WhatsApp confirmation
      try {
        const booking = await getDocById<Booking>("bookings", payment.bookingId);
        let optIn = true;
        if (payment.userId) {
          const userProfile = await getDocById<Record<string, unknown>>("users", payment.userId);
          if (userProfile && userProfile.whatsappOptIn === false) {
            optIn = false;
          }
        }
        if (optIn) {
          await sendWhatsAppMessage(payment.phoneNumber, "payment_success", {
            customerName: booking?.customerName || "Customer",
            amount: payment.amount,
            receipt: mockReceipt
          });
        }
      } catch (wsErr) {
        console.error("Failed to dispatch WhatsApp confirmation on sandbox reconcile:", wsErr);
      }

      // Dispatch audit log
      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId: paymentId,
        bookingId: payment.bookingId,
        action: "reconciliation_run",
        previousStatus: "pending",
        newStatus: "success",
        details: { mode: "sandbox_simulation", mockReceipt },
        timestamp: new Date().toISOString()
      });

      const updatedPayment = await getDocById<Payment>("payments", paymentId);
      return NextResponse.json({
        success: true,
        reconciled: true,
        status: "success",
        payment: updatedPayment,
        message: "Sandbox transaction successfully reconciled and approved."
      });
    }

    // 3. LIVE SAFARICOM DARAJA RECONCILIATION
    const token = await generateMpesaToken();
    const shortcode = process.env.MPESA_SHORTCODE || "";
    const passkey = process.env.MPESA_PASSKEY || "";
    const isProduction = process.env.MPESA_ENVIRONMENT === "production";
    
    const baseUrl = isProduction 
      ? "https://api.safaricom.co.ke" 
      : "https://sandbox.safaricom.co.ke";

    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14); // Format: YYYYMMDDHHmmss
      
    const password = generatePassword(shortcode, passkey, timestamp);

    const queryPayload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: payment.transactionId
    };

    console.log(`[M-Pesa Reconciliation] Sending live status query request to Daraja...`);
    const response = await fetch(
      `${baseUrl}/mpesa/stkpushquery/v1/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(queryPayload)
      }
    );

    if (!response.ok) {
      // If Safaricom's query endpoint is unreachable or throws errors:
      const errorText = await response.text();
      console.error(`[M-Pesa Reconciliation] Daraja status query failed:`, errorText);
      
      // If the transaction has been pending for over 10 minutes, escalate to Dead-Letter Queue (DLQ)
      const elapsedMs = new Date().getTime() - new Date(payment.createdAt).getTime();
      if (elapsedMs > 10 * 60 * 1000) {
        console.warn(`[M-Pesa Reconciliation] Escalating transaction ${paymentId} to DLQ (Unresolved >10 mins)`);
        
        await updateDocById<Payment>("payments", paymentId, {
          status: "requires_manual_reconciliation" as unknown as PaymentStatus, // Escalate status
          gatewayResponse: "Escalated to DLQ: Safaricom status query failed repeatedly."
        });

        // Update booking to failed as well
        await updateDocById("bookings", payment.bookingId, {
          status: "failed"
        });

        await addDocToCol<Record<string, unknown>>("payment_logs", {
          paymentId: paymentId,
          bookingId: payment.bookingId,
          action: "escalated_to_dlq",
          previousStatus: "pending",
          newStatus: "requires_manual_reconciliation",
          details: { error: errorText, reason: "Query failed on stale pending item" },
          timestamp: new Date().toISOString()
        });

        const updatedPayment = await getDocById<Payment>("payments", paymentId);
        return NextResponse.json({
          success: true,
          reconciled: true,
          status: "requires_manual_reconciliation",
          payment: updatedPayment,
          message: "Transaction escalated to Dead-Letter Queue (DLQ) due to status query failure."
        });
      }

      throw new Error(`Safaricom Daraja query failed: ${errorText}`);
    }

    const queryResult = await response.json();
    console.log(`[M-Pesa Reconciliation] Query result:`, queryResult);

    const mpesaResultCode = queryResult.ResultCode; // Note: "0" indicates success
    const mpesaResultDesc = queryResult.ResultDesc;

    if (mpesaResultCode === "0") {
      // Reconciled to SUCCESS
      const mockReceipt = `MPESA_${payment.transactionId.slice(-6).toUpperCase()}_REC`;
      
      await updateDocById<Payment>("payments", paymentId, {
        status: "success",
        transactionId: mockReceipt,
        gatewayResponse: "Reconciled via Daraja Query API"
      });

      await updateDocById("bookings", payment.bookingId, {
        status: "scheduled"
      });

      // Dispatch WhatsApp confirmation
      try {
        const booking = await getDocById<Booking>("bookings", payment.bookingId);
        let optIn = true;
        if (payment.userId) {
          const userProfile = await getDocById<Record<string, unknown>>("users", payment.userId);
          if (userProfile && userProfile.whatsappOptIn === false) {
            optIn = false;
          }
        }
        if (optIn) {
          await sendWhatsAppMessage(payment.phoneNumber, "payment_success", {
            customerName: booking?.customerName || "Customer",
            amount: payment.amount,
            receipt: mockReceipt
          });
        }
      } catch (wsErr) {
        console.error("Failed to dispatch WhatsApp confirmation on live reconcile:", wsErr);
      }

      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId: paymentId,
        bookingId: payment.bookingId,
        action: "reconciliation_run",
        previousStatus: "pending",
        newStatus: "success",
        details: queryResult,
        timestamp: new Date().toISOString()
      });

      const updatedPayment = await getDocById<Payment>("payments", paymentId);
      return NextResponse.json({
        success: true,
        reconciled: true,
        status: "success",
        payment: updatedPayment,
        message: "Payment successfully reconciled and approved via Safaricom query."
      });
    } else {
      // Reconciled to FAILED / CANCELLED
      await updateDocById<Payment>("payments", paymentId, {
        status: "failed",
        gatewayResponse: mpesaResultDesc || "Failed / Cancelled by Safaricom"
      });

      await updateDocById("bookings", payment.bookingId, {
        status: "cancelled"
      });

      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId: paymentId,
        bookingId: payment.bookingId,
        action: "reconciliation_run",
        previousStatus: "pending",
        newStatus: "failed",
        details: queryResult,
        timestamp: new Date().toISOString()
      });

      const updatedPayment = await getDocById<Payment>("payments", paymentId);
      return NextResponse.json({
        success: true,
        reconciled: true,
        status: "failed",
        payment: updatedPayment,
        message: `Payment successfully reconciled and rejected: ${mpesaResultDesc}`
      });
    }

  } catch (err: unknown) {
    console.error("[M-Pesa Reconciliation] Query exception error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
