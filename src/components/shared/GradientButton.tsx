"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GradientButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  children: React.ReactNode;
  variant?: "cyan" | "purple" | "glass" | "pink";
  size?: "sm" | "md" | "lg";
  className?: string;
  glow?: boolean;
}

export function GradientButton({
  children,
  variant = "cyan",
  size = "md",
  className,
  glow = true,
  ...props
}: GradientButtonProps) {
  const baseStyles = "relative inline-flex items-center justify-center font-medium rounded-xl transition-all duration-300 cursor-pointer overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none";
  
  const variants = {
    cyan: "bg-gradient-to-r from-cyan-500 to-blue-600 text-black hover:from-cyan-400 hover:to-blue-500 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/40 focus:ring-cyan-400",
    purple: "bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-400 hover:to-pink-500 shadow-lg shadow-purple-500/20 hover:shadow-purple-400/40 focus:ring-purple-500",
    pink: "bg-gradient-to-r from-pink-500 to-rose-600 text-white hover:from-pink-400 hover:to-rose-500 shadow-lg shadow-pink-500/20 hover:shadow-pink-400/40 focus:ring-pink-400",
    glass: "glass-card text-white hover:bg-white/10 hover:border-white/20 focus:ring-white/30"
  };

  const sizes = {
    sm: "px-4 py-2 text-xs font-semibold rounded-lg",
    md: "px-6 py-3 text-sm font-semibold",
    lg: "px-8 py-4 text-base font-bold rounded-2xl"
  };

  const glowColors = {
    cyan: "bg-cyan-500/30",
    purple: "bg-purple-500/30",
    pink: "bg-pink-500/30",
    glass: "bg-white/5"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {/* Soft Glow Layer behind the button */}
      {glow && variant !== "glass" && (
        <span className={cn(
          "absolute inset-0 -z-10 blur-xl opacity-0 hover:opacity-100 transition-opacity duration-500 rounded-xl",
          glowColors[variant]
        )} />
      )}

      {/* Glossy Overlay Highlight */}
      <span className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

      {/* Button Content */}
      <span className="relative z-10 flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}

export default GradientButton;
