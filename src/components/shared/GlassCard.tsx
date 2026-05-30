"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  children: React.ReactNode;
  glowColor?: "cyan" | "purple" | "none";
  interactive?: boolean;
  className?: string;
  onClick?: () => void;
}

export function GlassCard({
  children,
  glowColor = "none",
  interactive = true,
  className,
  onClick,
  ...props
}: GlassCardProps) {
  const glowClasses = {
    cyan: "glass-card-glow-cyan",
    purple: "glass-card-glow-purple",
    none: ""
  };

  if (interactive) {
    return (
      <motion.div
        onClick={onClick}
        className={cn(
          "glass-card relative overflow-hidden rounded-2xl p-6",
          glowColor !== "none" && glowClasses[glowColor],
          onClick && "cursor-pointer",
          className
        )}
        whileHover={{ y: -4, scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        {...props}
      >
        {/* Light Reflection Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.04] pointer-events-none" />
        
        {/* Subtle Bottom Glow Light Beam */}
        <div className="absolute -bottom-1/2 left-0 right-0 -z-10 h-1/2 bg-gradient-to-t from-white/[0.02] to-transparent pointer-events-none blur-xl" />
        
        {children}
      </motion.div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        "glass-card relative overflow-hidden rounded-2xl p-6",
        glowColor !== "none" && glowClasses[glowColor],
        onClick && "cursor-pointer",
        className
      )}
      {...props}
    >
      {/* Light Reflection Overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.04] pointer-events-none" />
      
      {/* Subtle Bottom Glow Light Beam */}
      <div className="absolute -bottom-1/2 left-0 right-0 -z-10 h-1/2 bg-gradient-to-t from-white/[0.02] to-transparent pointer-events-none blur-xl" />
      
      {children}
    </div>
  );
}

export default GlassCard;
