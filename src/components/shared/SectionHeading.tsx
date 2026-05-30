"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  badge?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  title,
  subtitle,
  badge,
  align = "left",
  className
}: SectionHeadingProps) {
  const containerVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number]
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  const alignmentClasses = {
    left: "text-left items-start",
    center: "text-center items-center justify-center"
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      className={cn("flex flex-col mb-10 w-full", alignmentClasses[align], className)}
    >
      {badge && (
        <motion.span
          variants={itemVariants}
          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-neon-cyan/20 bg-neon-cyan/5 text-neon-cyan mb-4 shadow-glass-glow shadow-[0_0_15px_rgba(0,240,255,0.05)]"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
          {badge}
        </motion.span>
      )}
      
      <motion.h2
        variants={itemVariants}
        className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight"
      >
        <span className="text-gradient">{title}</span>
      </motion.h2>

      {subtitle && (
        <motion.p
          variants={itemVariants}
          className="text-base md:text-lg text-gray-400 max-w-2xl font-light leading-relaxed"
        >
          {subtitle}
        </motion.p>
      )}

      {/* Decorative Gradient Underline */}
      <motion.div 
        variants={itemVariants}
        className={cn(
          "h-0.5 w-16 bg-gradient-to-r from-neon-cyan to-neon-purple mt-6 rounded-full",
          align === "center" && "mx-auto"
        )}
      />
    </motion.div>
  );
}

export default SectionHeading;
