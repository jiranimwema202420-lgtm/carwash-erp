"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { Mail, Lock, Eye, EyeOff, ShieldCheck, LogIn, ArrowRight, Server } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login, logout } = useAuth();
  const { success, error, warning } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsSubmitting(true);
    try {
      const authUser = await login(email, password);
      
      // Determine role property on profile
      const role = (authUser as { role?: string }).role || "customer";
      
      // Strict role check: Only allow admin or super_admin
      if (role === "super_admin" || role === "admin") {
        success(`Access Granted! Welcome back Administrator, ${authUser.displayName || "Admin"}.`);
        router.push("/dashboard/admin");
      } else {
        // Log out immediately to prevent token retention in session scopes
        await logout();
        warning("Access Denied: Your account role lacks authorization for the administrative telemetry systems.");
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to authenticate credentials. Please verify your details.";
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
        
        {/* Card Header with administrative visuals */}
        <div className="space-y-1 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-neon-cyan/5 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan mb-2 animate-pulse">
            <Server className="w-5 h-5" />
          </div>
          
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
            Console Telemetry Access
            <ShieldCheck className="w-4.5 h-4.5 text-neon-cyan" />
          </h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
            Administrative Control Authentication
          </p>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Admin Email ID</label>
            <div className="relative flex items-center">
              <Mail className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E.g., admin@autoglow.co.ke"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300 font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Secure Pin/Password</label>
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
            {isSubmitting ? "Authorizing node..." : "Establish Console Connection"}
            <LogIn className="w-4 h-4 ml-1.5" />
          </GradientButton>
        </form>

        {/* Footer info link back to client view */}
        <p className="text-[10px] text-gray-500 text-center font-medium">
          Non-administrative account?{" "}
          <Link href="/login" className="text-neon-cyan font-bold hover:underline ml-1">
            Client Portal Login
            <ArrowRight className="w-3.5 h-3.5 inline ml-0.5" />
          </Link>
        </p>

      </GlassCard>
    </motion.div>
  );
}
