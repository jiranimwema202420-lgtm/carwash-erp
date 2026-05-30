"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMpesa } from "@/hooks/useMpesa";
import { GlassCard } from "../shared/GlassCard";
import { GradientButton } from "../shared/GradientButton";
import { ShieldAlert, CheckCircle2, X, RefreshCw, Smartphone, CreditCard } from "lucide-react";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  phoneNumber: string;
  amount: number;
  bookingId: string;
  userId: string;
  onPaymentSuccess?: (receipt: string) => void;
}

export function PaymentModal({
  isOpen,
  onClose,
  phoneNumber,
  amount,
  bookingId,
  userId,
  onPaymentSuccess
}: PaymentModalProps) {
  const {
    paymentStatus,
    paymentResult,
    apiError,
    initiatePayment,
    resetPaymentState
  } = useMpesa();

  // Auto-initiate payment when modal opens
  useEffect(() => {
    if (isOpen) {
      initiatePayment({
        phoneNumber,
        amount,
        bookingId,
        userId
      });
    }
    return () => {
      resetPaymentState();
    };
  }, [isOpen, phoneNumber, amount, bookingId, userId, initiatePayment, resetPaymentState]);

  // Handle successful payments
  useEffect(() => {
    if (paymentStatus === "success" && paymentResult && onPaymentSuccess) {
      onPaymentSuccess(paymentResult.transactionId);
    }
  }, [paymentStatus, paymentResult, onPaymentSuccess]);

  const handleRetry = () => {
    initiatePayment({
      phoneNumber,
      amount,
      bookingId,
      userId
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop screen overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal box */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 26 }}
            className="relative w-full max-w-md z-10"
          >
            <GlassCard
              glowColor={paymentStatus === "success" ? "none" : "purple"}
              interactive={false}
              className="border border-white/10 bg-black/90 p-8 space-y-6 text-center shadow-glass-glow shadow-[0_0_30px_rgba(217,70,239,0.15)]"
            >
              {/* Close Button */}
              {paymentStatus !== "processing" && (
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05] text-gray-500 hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {/* Title Header */}
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
                  <CreditCard className="w-5 h-5 text-neon-purple animate-pulse" />
                  M-Pesa Express Payment
                </h3>
                <p className="text-[10px] text-gray-500 font-light">
                  Safaricom Daraja Push Checkout Integration
                </p>
              </div>

              {/* 1. PROCESSING / AWAITING STATE */}
              {paymentStatus === "processing" && (
                <div className="py-6 space-y-6 flex flex-col items-center">
                  {/* Glowing Loader */}
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-2 border-white/[0.04] border-t-neon-purple animate-spin" />
                    <Smartphone className="w-6 h-6 text-neon-purple animate-pulse" />
                  </div>

                  <div className="space-y-2 max-w-xs mx-auto">
                    <p className="text-xs font-bold text-white">Sending STK Push Prompt...</p>
                    <p className="text-[10px] text-gray-500 font-light leading-relaxed">
                      Safaricom is sending a secure transaction prompt to M-Pesa line <span className="text-white font-mono font-semibold">{phoneNumber}</span>. <br />
                      Please check your phone screen and enter your M-Pesa PIN to complete payment of <span className="text-white font-bold">KES {amount}</span>.
                    </p>
                  </div>

                  {/* Polling bar */}
                  <div className="w-32 h-1.5 bg-white/[0.04] rounded-full overflow-hidden relative shadow-inner">
                    <motion.div
                      initial={{ left: "-100%" }}
                      animate={{ left: "100%" }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      className="absolute top-0 bottom-0 w-1/3 bg-neon-purple rounded-full shadow-[0_0_8px_#d946ef]"
                    />
                  </div>
                </div>
              )}

              {/* 2. SUCCESS STATE */}
              {paymentStatus === "success" && paymentResult && (
                <div className="py-4 space-y-5 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-white">Payment Confirmed!</p>
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400 font-mono block">
                      Receipt Code: {paymentResult.transactionId}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-[#050508]/60 border border-white/[0.03] w-full text-left space-y-2.5 font-mono text-[10px]">
                    <div className="flex justify-between text-gray-500">
                      <span>Booking Reference:</span>
                      <span className="text-white font-bold">{bookingId.slice(-6).toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Amount Received:</span>
                      <span className="text-white font-bold">KES {paymentResult.amount}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>Gateway Source:</span>
                      <span className="text-neon-cyan">Safaricom Live</span>
                    </div>
                  </div>

                  <GradientButton
                    variant="glass"
                    onClick={onClose}
                    className="w-full h-11 text-xs font-bold cursor-pointer"
                  >
                    View Detailing Pass
                  </GradientButton>
                </div>
              )}

              {/* 3. FAILED / DECLINED STATE */}
              {paymentStatus === "failed" && (
                <div className="py-4 space-y-5 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
                    <ShieldAlert className="w-6 h-6 animate-bounce" />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-white">Payment Failed</p>
                    <p className="text-[10px] text-gray-500 font-light max-w-xs mx-auto leading-relaxed">
                      {apiError || "The M-Pesa STK transaction was declined or canceled by the user."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full pt-2">
                    <GradientButton
                      variant="glass"
                      onClick={onClose}
                      className="h-10 text-[10px] font-bold cursor-pointer"
                    >
                      Cancel
                    </GradientButton>
                    <GradientButton
                      variant="purple"
                      onClick={handleRetry}
                      className="h-10 text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Retry STK
                    </GradientButton>
                  </div>
                </div>
              )}

              {/* 4. TIMEOUT STATE */}
              {paymentStatus === "timeout" && (
                <div className="py-4 space-y-5 flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                    <ShieldAlert className="w-6 h-6" />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-white">Prompt Timeout</p>
                    <p className="text-[10px] text-gray-500 font-light max-w-xs mx-auto leading-relaxed">
                      Safaricom network timeout. Ensure your line is active, unlock your screen, and click below to request another STK push code.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full pt-2">
                    <GradientButton
                      variant="glass"
                      onClick={onClose}
                      className="h-10 text-[10px] font-bold cursor-pointer"
                    >
                      Cancel
                    </GradientButton>
                    <GradientButton
                      variant="purple"
                      onClick={handleRetry}
                      className="h-10 text-[10px] font-bold cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Resend STK
                    </GradientButton>
                  </div>
                </div>
              )}

            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default PaymentModal;
