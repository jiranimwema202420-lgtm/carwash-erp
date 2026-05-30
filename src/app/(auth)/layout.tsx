"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full relative flex flex-col items-center justify-center p-6 bg-[#030303] overflow-hidden select-none">
      
      {/* Background Animated Neon Glow Auroras */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-neon-cyan/5 blur-[120px] rounded-full animate-float" />
        <div className="absolute bottom-10 left-1/3 w-[450px] h-[450px] bg-neon-purple/5 blur-[140px] rounded-full animate-glow" style={{ animationDelay: "2s" }} />
      </div>

      {/* Top Left: Home / Detailing Entrance portal */}
      <div className="absolute top-8 left-8 z-20">
        <Link href="/">
          <motion.button
            whileHover={{ x: -2 }}
            className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider text-gray-500 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-neon-cyan" />
            Landing Home
          </motion.button>
        </Link>
      </div>

      {/* Core Center Auth Brand logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-glass-glow shadow-[0_0_12px_rgba(0,240,255,0.2)]">
            <Sparkles className="w-4.5 h-4.5 text-black stroke-[2.5]" />
          </div>
          <div className="flex flex-col leading-none text-left">
            <span className="font-extrabold text-sm tracking-wider uppercase bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              AutoGlow
            </span>
            <span className="text-[9px] text-neon-cyan font-bold tracking-widest uppercase">
              Services
            </span>
          </div>
        </Link>
      </div>

      {/* Auth Viewport Content container */}
      <main className="w-full flex justify-center z-10">
        {children}
      </main>
      
    </div>
  );
}
