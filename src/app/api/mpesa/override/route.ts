import { NextResponse } from "next/server";
import { getDocById, updateDocById, addDocToCol } from "@/lib/firebase/firestore";
import { adminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { Payment, User, Booking } from "@/types/models";
import { sendWhatsAppMessage } from "@/lib/notifications/whatsapp";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { paymentId, action, justification } = body; // action: "approve" | "reject"

    if (!paymentId || !action || !justification) {
      return NextResponse.json(
        { error: "Missing required override parameters: paymentId, action, justification." },
        { status: 400 }
      );
    }

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json({ error: "Invalid override action. Must be 'approve' or 'reject'." }, { status: 400 });
    }

    const payment = await getDocById<Payment>("payments", paymentId);
    if (!payment) {
      return NextResponse.json({ error: `Payment record ${paymentId} not found.` }, { status: 404 });
    }

    // 1. SECURE ADMINISTRATIVE PRIVILEGE AUTHENTICATION
    let adminEmail = "sandbox-admin@autoglow.co.ke";
    
    if (isAdminConfigured && adminAuth) {
      const authHeader = request.headers.get("Authorization");
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Unauthorized: Missing administrative credentials." }, { status: 401 });
      }
      
      const token = authHeader.split("Bearer ")[1];
      try {
        const decodedToken = await adminAuth.verifyIdToken(token);
        const uid = decodedToken.uid;
        adminEmail = decodedToken.email || "admin@autoglow.co.ke";
        
        // Fetch role from Firestore database to verify role bounds
        const userDoc = await getDocById<User>("users", uid);
        if (!userDoc || (userDoc.role !== "admin" && userDoc.role !== "super_admin")) {
          return NextResponse.json({ error: "Forbidden: Administrative privileges required." }, { status: 403 });
        }
      } catch (authError) {
        const errorMsg = authError instanceof Error ? authError.message : String(authError);
        return NextResponse.json({ error: `Unauthorized token validation: ${errorMsg}` }, { status: 401 });
      }
    } else {
      console.log(`[M-Pesa Override] Bypass JWT check (Running in serverless developer sandbox mode).`);
    }

    const previousStatus = payment.status;

    // 2. FORCE APPROVE override
    if (action === "approve") {
      console.log(`[M-Pesa Override] Admin ${adminEmail} forced approval on payment: ${paymentId}`);
      
      const forcedReceipt = `MPESA_${payment.transactionId.slice(-6).toUpperCase()}_MAN`;

      // Update payment status to success
      await updateDocById<Payment>("payments", paymentId, {
        status: "success",
        transactionId: forcedReceipt,
        gatewayResponse: `Forced success override by admin: ${adminEmail}`
      });

      // Update linked booking status to scheduled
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
            receipt: forcedReceipt
          });
        }
      } catch (wsErr) {
        console.error("Failed to dispatch WhatsApp confirmation on manual override approval:", wsErr);
      }

      // structured Audit Log
      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId,
        bookingId: payment.bookingId,
        action: "manual_override_approve",
        previousStatus,
        newStatus: "success",
        details: { adminEmail, justification, forcedReceipt },
        timestamp: new Date().toISOString()
      });

      const updatedPayment = await getDocById<Payment>("payments", paymentId);
      return NextResponse.json({
        success: true,
        status: "success",
        payment: updatedPayment,
        message: `Payment successfully overridden to success by ${adminEmail}.`
      });
    }

    // 3. FORCE REJECT / ROLLBACK override
    if (action === "reject") {
      console.log(`[M-Pesa Override] Admin ${adminEmail} forced rejection on payment: ${paymentId}`);

      // Update payment status to failed
      await updateDocById<Payment>("payments", paymentId, {
        status: "failed",
        gatewayResponse: `Forced rejection override by admin: ${adminEmail}`
      });

      // Rollback linked booking status to cancelled
      await updateDocById("bookings", payment.bookingId, {
        status: "cancelled"
      });

      // structured Audit Log
      await addDocToCol<Record<string, unknown>>("payment_logs", {
        paymentId,
        bookingId: payment.bookingId,
        action: "manual_override_reject",
        previousStatus,
        newStatus: "failed",
        details: { adminEmail, justification },
        timestamp: new Date().toISOString()
      });

      const updatedPayment = await getDocById<Payment>("payments", paymentId);
      return NextResponse.json({
        success: true,
        status: "failed",
        payment: updatedPayment,
        message: `Payment successfully overridden to failed (booking rolled back) by ${adminEmail}.`
      });
    }

  } catch (err: unknown) {
    console.error("[M-Pesa Override] Critical failure:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
