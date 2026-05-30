"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { Mail, Lock, Eye, EyeOff, Sparkles, LogIn, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();
  const { success, error } = useToast();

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
      success(`Welcome back, ${authUser.displayName || "Client"}! Authentication verified.`);
      
      // Determine redirection path based on role properties in mock/live profile
      const role = (authUser as { role?: string }).role || "customer";
      if (role === "super_admin" || role === "admin") {
        router.push("/dashboard/admin");
      } else if (role === "staff") {
        router.push("/dashboard/staff");
      } else {
        router.push("/dashboard/customer");
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to authenticate credentials. Please verify your details.";
      error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    try {
      const authUser = await loginWithGoogle();
      success(`Successfully signed in with Google as ${authUser.displayName || "Guest"}!`);
      
      const role = (authUser as { role?: string }).role || "customer";
      if (role === "super_admin" || role === "admin") {
        router.push("/dashboard/admin");
      } else if (role === "staff") {
        router.push("/dashboard/staff");
      } else {
        router.push("/dashboard/customer");
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Google Authentication cancelled or failed.";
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
        
        {/* Card Header */}
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
            Welcome Portal
            <Sparkles className="w-4.5 h-4.5 text-neon-cyan animate-pulse" />
          </h2>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">
            Enter your credentials to access AutoGlow Services
          </p>
        </div>

        {/* Credentials Form */}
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
                placeholder="E.g., client@autoglow.co.ke"
                className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Account Password</label>
              <Link href="/forgot-password" className="text-[9px] font-bold text-neon-cyan hover:underline tracking-wide">
                Forgot password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-gray-500 absolute left-3" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full h-11 pl-9 pr-10 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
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
            variant="purple"
            disabled={isSubmitting}
            className="w-full h-11 font-bold text-xs cursor-pointer mt-2"
          >
            {isSubmitting ? "Verifying..." : "Sign In"}
            <LogIn className="w-4 h-4 ml-1.5" />
          </GradientButton>
        </form>

        {/* Divider */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-white/[0.04]"></div>
          <span className="flex-shrink mx-4 text-[9px] uppercase font-bold tracking-widest text-gray-600">Or continue with</span>
          <div className="flex-grow border-t border-white/[0.04]"></div>
        </div>

        {/* Google Sign-in trigger */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isSubmitting}
          className="w-full h-11 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 hover:border-neon-cyan/30 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 group shadow-inner relative overflow-hidden"
        >
          {/* Neon cyan glowing orb hover element */}
          <div className="absolute inset-0 bg-neon-cyan/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          
          <svg className="w-4 h-4 shrink-0 group-hover:scale-105 transition-transform" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              style={{ fill: "#4285F4" }}
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              style={{ fill: "#34A853" }}
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              style={{ fill: "#FBBC05" }}
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              style={{ fill: "#EA4335" }}
            />
          </svg>
          Google Authentication
        </button>

        {/* Footer info link */}
        <p className="text-[10px] text-gray-500 text-center font-medium">
          New to AutoGlow?{" "}
          <Link href="/register" className="text-neon-cyan font-bold hover:underline ml-1">
            Register Customer Account
            <ArrowRight className="w-3.5 h-3.5 inline ml-0.5" />
          </Link>
        </p>

      </GlassCard>
    </motion.div>
  );
}
