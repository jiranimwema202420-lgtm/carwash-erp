"use client";

import React from "react";
import { usePwa } from "@/hooks/usePwa";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Download, Share, PlusSquare, Smartphone } from "lucide-react";
import { GradientButton } from "./GradientButton";
import { GlassCard } from "./GlassCard";

export function PwaInstallBanner() {
  const {
    isInstallable,
    isIos,
    showIosTip,
    setShowIosTip,
    triggerInstallPrompt,
    isStandalone
  } = usePwa();

  // Self-hide if already running in standalone mode (installed app launched)
  if (isStandalone) return null;

  return (
    <AnimatePresence>
      {/* 1. Android/Chrome Install Prompt Banner */}
      {isInstallable && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-96 z-50 text-left select-none"
        >
          <GlassCard
            glowColor="purple"
            interactive={false}
            className="border border-white/10 bg-black/90 p-5 shadow-glass-glow flex items-start gap-4 shadow-[0_0_30px_rgba(217,70,239,0.15)] relative"
          >
            {/* emblem */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center text-black shrink-0 relative">
              <Sparkles className="w-5.5 h-5.5 stroke-[2.2]" />
            </div>

            {/* Content info */}
            <div className="flex-1 space-y-1.5 pr-4">
              <h4 className="text-xs font-bold text-white tracking-wide">
                Install AutoGlow App
              </h4>
              <p className="text-[10px] text-gray-400 leading-relaxed font-light">
                Add to your home screen for rapid offline scheduling, instant ticket scans, and push notifications.
              </p>
              
              <div className="flex gap-2 pt-1.5">
                <GradientButton
                  variant="purple"
                  onClick={triggerInstallPrompt}
                  className="h-8 text-[9px] font-black px-3.5 flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  Install App
                </GradientButton>
              </div>
            </div>

            {/* Dismiss trigger */}
            <button
              onClick={() => triggerInstallPrompt()} // safe cancel bypass
              className="absolute top-3.5 right-3.5 p-1 rounded-md text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </GlassCard>
        </motion.div>
      )}

      {/* 2. iOS Apple Safari Custom Walkthrough Tip Overlay */}
      {isIos && (
        <div className="fixed bottom-6 left-4 right-4 z-50 pointer-events-none flex justify-center">
          {/* iOS Launcher Trigger banner if not already expanded */}
          {!showIosTip && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="pointer-events-auto"
            >
              <GlassCard
                interactive={false}
                className="border border-white/5 bg-black/90 p-4 shadow-glass-glow flex items-center gap-4 cursor-pointer"
                onClick={() => setShowIosTip(true)}
              >
                <Smartphone className="w-4.5 h-4.5 text-neon-cyan shrink-0" />
                <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                  Install AutoGlow on iOS
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
              </GlassCard>
            </motion.div>
          )}

          {/* iOS share sheet popup guide */}
          {showIosTip && (
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 80, opacity: 0 }}
              className="w-full max-w-sm pointer-events-auto"
            >
              <GlassCard
                glowColor="cyan"
                interactive={false}
                className="border border-white/10 bg-black/95 p-6 shadow-glass-glow shadow-[0_0_30px_rgba(0,240,255,0.1)] space-y-4 text-center relative"
              >
                <button
                  onClick={() => setShowIosTip(false)}
                  className="absolute top-4 right-4 p-1 rounded-md text-gray-500 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <h4 className="text-xs font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
                  <Smartphone className="w-4.5 h-4.5 text-neon-cyan" />
                  Install AutoGlow on Apple iPhone
                </h4>

                <div className="p-4 rounded-xl bg-white/[0.01] border border-white/[0.04] text-[10px] text-gray-400 text-left space-y-3 leading-relaxed">
                  <div className="flex items-start gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-white/[0.04] text-white flex items-center justify-center font-bold font-mono text-[9px] shrink-0 mt-0.5">
                      1
                    </span>
                    <p>
                      Tap the Apple <strong className="text-white flex items-center gap-1 inline-flex">Share <Share className="w-3 h-3 stroke-[2] text-neon-cyan" /></strong> button in the bottom menu bar of your Safari browser.
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-4 h-4 rounded-full bg-white/[0.04] text-white flex items-center justify-center font-bold font-mono text-[9px] shrink-0 mt-0.5">
                      2
                    </span>
                    <p>
                      Scroll down the Apple share menu and tap <strong className="text-white flex items-center gap-1 inline-flex">Add to Home Screen <PlusSquare className="w-3 h-3 text-neon-cyan" /></strong>.
                    </p>
                  </div>
                </div>

                <GradientButton
                  variant="glass"
                  onClick={() => setShowIosTip(false)}
                  className="w-full h-9 text-[9px] font-black uppercase cursor-pointer"
                >
                  Dismiss Guide
                </GradientButton>
              </GlassCard>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}

import { ChevronRight } from "lucide-react";
export default PwaInstallBanner;
