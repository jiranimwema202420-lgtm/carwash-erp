import { NextResponse } from "next/server";
import { getDocById, updateDocById } from "@/lib/firebase/firestore";
import { Payment } from "@/types/models";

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

    // AUTOMATED DEVELOPER SANDBOX CALLBACK SIMULATOR
    // If the payment is pending and is tagged as a sandbox checkout, simulate a successful M-Pesa callback!
    if (payment.status === "pending" && payment.transactionId.startsWith("ws_CO_Sandbox_")) {
      const now = new Date();
      const elapsedSeconds = (now.getTime() - new Date(payment.createdAt).getTime()) / 1000;
      
      // Allow a 3.5 seconds waiting delay to let the frontend show M-Pesa spinner
      if (elapsedSeconds >= 3.5) {
        console.log(`[M-Pesa Sandbox Simulator] Simulating successful callback for: ${paymentId}`);
        
        const mockReceipt = `MPESA_${Math.random().toString(36).substr(2, 6).toUpperCase()}_SND`;
        
        // Update payment to success in Firestore
        await updateDocById<Payment>("payments", paymentId, {
          status: "success",
          transactionId: mockReceipt,
          gatewayResponse: "Sandbox approved"
        });

        // Confirm linked booking document
        await updateDocById("bookings", payment.bookingId, {
          status: "scheduled"
        });

        // Fetch freshly updated record to return
        const updatedPayment = await getDocById<Payment>("payments", paymentId);
        return NextResponse.json({
          success: true,
          status: "success",
          payment: updatedPayment,
          message: "Sandbox transaction successfully simulated and approved."
        });
      }
    }

    return NextResponse.json({
      success: true,
      status: payment.status, // "pending", "success", "failed"
      payment
    });

  } catch (err: unknown) {
    console.error("Payment Query Route failure:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}
