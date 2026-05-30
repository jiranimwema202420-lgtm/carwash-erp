"use client";

import React from "react";
import { BookingWizard } from "@/components/public/BookingWizard";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Sparkles, CalendarDays } from "lucide-react";

export default function PublicBookingsPage() {
  return (
    <div className="relative min-h-[90vh] py-20 flex flex-col items-center justify-center overflow-hidden bg-bg-dark">
      {/* Visual background overlapping glowing aurora orbs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 -z-10 w-96 h-96 bg-neon-cyan/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 -z-10 w-[420px] h-[420px] bg-neon-purple/5 rounded-full blur-[140px] animate-pulse" />

      {/* Grid Pattern overlays */}
      <div className="absolute inset-0 -z-20 bg-grid-pattern opacity-[0.03] pointer-events-none" />

      <div className="w-full max-w-5xl px-4 flex flex-col items-center gap-10">
        {/* Header Title Section */}
        <AnimatedContainer type="slide-up" delay={0.05} className="text-center max-w-xl space-y-3">
          <SectionHeading
            badge="Detailing Reservation"
            title="Book Your Signature Shine"
            subtitle="Secure your detailing slot, reserve parking slots, or schedule a premium home vacuum instantly viaSafircom M-Pesa."
            className="mb-0 text-center"
            align="center"
          />
          <div className="flex items-center justify-center gap-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-neon-cyan" />
              Live Calendars Slot Checkers
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-neon-purple" />
              Auto-Generated Access passes
            </span>
          </div>
        </AnimatedContainer>

        {/* Unified multi-step wizard card */}
        <AnimatedContainer type="scale" delay={0.12} className="w-full flex justify-center">
          <BookingWizard />
        </AnimatedContainer>
      </div>
    </div>
  );
}
