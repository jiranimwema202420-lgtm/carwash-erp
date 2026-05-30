"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { User, Mail, Phone, Lock, Eye, EyeOff, Sparkles, UserPlus, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const { success, error } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setIsSubmitting(true);
    try {
      await register(email, password, name, phone || undefined);
      success(`Welcome to AutoGlow, ${name}! Your customer account has been created successfully.`);
      router.push("/dashboard/customer");
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to create account. Please verify your details.";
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
      <GlassCard interactive={false} glowColor="cyan" className="border border-white/5 bg-black/60 shadow-glass-glow p-8 space-y-6">
        
        {/* Card Header */}
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
            Register Account
            <Sparkles className="w-4.5 h-4.5 text-neon-cyan animate-pulse" />
          </h2>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
            Create your premium detailing portal access
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Full Name</label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g., Jane Cooper"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E.g., jane@autoglow.co.ke"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Phone Number (Optional)</label>
            <div className="relative flex items-center">
              <Phone className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="E.g., 0712345678"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Create Password</label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 pl-9 pr-10 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 rounded hover:bg-white/5 text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <GradientButton
            type="submit"
            variant="cyan"
            disabled={isSubmitting}
            className="w-full h-11 font-bold text-xs cursor-pointer mt-2"
          >
            {isSubmitting ? "Creating account..." : "Register Account"}
            <UserPlus className="w-4 h-4 ml-1.5" />
          </GradientButton>
        </form>

        {/* Footer link to Login */}
        <p className="text-[10px] text-gray-500 text-center font-medium border-t border-white/[0.04] pt-4">
          Already have an account?{" "}
          <Link href="/login" className="text-neon-cyan font-bold hover:underline ml-1">
            Sign In Portal
            <ArrowLeft className="w-3.5 h-3.5 inline ml-0.5" />
          </Link>
        </p>

      </GlassCard>
    </motion.div>
  );
}
