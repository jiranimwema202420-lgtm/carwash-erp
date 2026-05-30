"use client";

import { useState, useCallback, useRef } from "react";
import { useToast } from "@/providers/ToastProvider";
import { Payment } from "@/types/models";

export type PaymentStatus = "idle" | "processing" | "success" | "failed" | "timeout";

export function useMpesa() {
  const { success, error, warning } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("idle");
  const [paymentResult, setPaymentResult] = useState<Payment | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const resetPaymentState = useCallback(() => {
    clearTimers();
    setPaymentStatus("idle");
    setPaymentResult(null);
    setApiError(null);
  }, [clearTimers]);

  // Start polling Firestore for status updates
  const startStatusPolling = useCallback((paymentId: string) => {
    clearTimers();
    setPaymentStatus("processing");

    // Query status every 1.5 seconds with automated retry checking
    let consecutiveErrors = 0;
    pollIntervalRef.current = setInterval(async () => {
      try {
        const response = await fetch(`/api/mpesa/query?paymentId=${paymentId}`);
        if (!response.ok) throw new Error("Query API responded with error");
        
        consecutiveErrors = 0; // reset on success
        const data = await response.json();
        
        if (data.status === "success") {
          clearTimers();
          setPaymentStatus("success");
          setPaymentResult(data.payment);
          success("Payment verified successfully! Detailing Ticket created.");
        } else if (data.status === "failed") {
          clearTimers();
          setPaymentStatus("failed");
          setApiError(data.payment?.gatewayResponse || "M-Pesa transaction was declined by user.");
          error("Transaction declined. Please try again.");
        }
      } catch (err) {
        consecutiveErrors += 1;
        console.warn(`[useMpesa] Query attempt failed (${consecutiveErrors}/5):`, err);
        if (consecutiveErrors >= 5) {
          clearTimers();
          setPaymentStatus("failed");
          setApiError("Network synchronization interrupted. Payment status unverified.");
          error("Network synchronization lost. Verification retries exhausted.");
        }
      }
    }, 1500);

    // Stop polling after 45 seconds (Timeout boundary)
    timeoutRef.current = setTimeout(() => {
      clearTimers();
      setPaymentStatus("timeout");
      setApiError("Transaction timed out. Please check your phone for STK prompt.");
      warning("Transaction timed out. Check Safaricom network coverage and retry.");
    }, 45000);

  }, [clearTimers, success, error, warning]);

  const initiatePayment = useCallback(async (checkoutData: {
    phoneNumber: string;
    amount: number;
    bookingId: string;
    userId: string;
  }) => {
    resetPaymentState();
    setPaymentStatus("processing");

    try {
      const response = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutData)
      });

      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || "STK Push checkout failed to process.");
      }

      console.log(`[useMpesa] Payment initiated CheckoutRequestID: ${data.checkoutRequestId}`);
      
      // Start polling statuses
      startStatusPolling(data.paymentId);
      return data;
      
    } catch (err: unknown) {
      clearTimers();
      setPaymentStatus("failed");
      const msg = err instanceof Error ? err.message : "M-Pesa API checkout failed.";
      setApiError(msg);
      error(msg);
      return null;
    }
  }, [resetPaymentState, startStatusPolling, clearTimers, error]);

  return {
    paymentStatus,
    paymentResult,
    apiError,
    initiatePayment,
    resetPaymentState
  };
}

export default useMpesa;
