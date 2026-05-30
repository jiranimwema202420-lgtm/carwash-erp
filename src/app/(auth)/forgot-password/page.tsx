"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { Mail, Sparkles, Send, ArrowLeft, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSubmitting(true);
    try {
      await resetPassword(email);
      success(`A password reset link has been dispatched to ${email}!`);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to deliver recovery request. Please verify your email.";
      error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md"
    >
      <GlassCard interactive={false} glowColor="purple" className="border border-white/5 bg-black/60 shadow-glass-glow p-8 space-y-6">
        
        {!submitted ? (
          <div className="space-y-6">
            {/* Card Header */}
            <div className="space-y-1 text-center">
              <h2 className="text-xl font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
                Recover Password
                <Sparkles className="w-4.5 h-4.5 text-neon-cyan animate-pulse" />
              </h2>
              <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
                We will email you a password recovery secure link
              </p>
            </div>

            {/* Recovery Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="E.g., account@autoglow.co.ke"
                    className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <GradientButton
                type="submit"
                variant="purple"
                disabled={isSubmitting}
                className="w-full h-11 font-bold text-xs cursor-pointer mt-2"
              >
                {isSubmitting ? "Delivering Link..." : "Send Reset Link"}
                <Send className="w-4 h-4 ml-1.5" />
              </GradientButton>
            </form>
          </div>
        ) : (
          <div className="text-center flex flex-col items-center gap-6 py-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold text-white tracking-wide">
                Link Dispatched!
              </h3>
              <p className="text-xs text-gray-500 font-light max-w-xs mx-auto leading-relaxed">
                Check your inbox at **{email}**. We have sent you a recovery email link to instantly set a new password.
              </p>
            </div>

            <GradientButton
              type="button"
              variant="glass"
              className="w-full h-11 text-xs font-bold"
              onClick={() => {
                setSubmitted(false);
                setEmail("");
              }}
            >
              Send Another Request
            </GradientButton>
          </div>
        )}

        {/* Footer Link back to Login */}
        <p className="text-[10px] text-gray-500 text-center font-medium border-t border-white/[0.04] pt-4">
          Remembered your password?{" "}
          <Link href="/login" className="text-neon-cyan font-bold hover:underline ml-1">
            Sign In Portal
            <ArrowLeft className="w-3.5 h-3.5 inline ml-0.5" />
          </Link>
        </p>

      </GlassCard>
    </motion.div>
  );
}
