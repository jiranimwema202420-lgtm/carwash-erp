"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/shared/GlassCard";
import { WifiOff, RefreshCw, Sparkles, AlertTriangle, Calendar, Clock, Car } from "lucide-react";
import { useToast } from "@/providers/ToastProvider";
import { cn } from "@/lib/utils";

interface OfflineBooking {
  id: string;
  serviceId: string;
  serviceName: string;
  totalAmount: number;
  date: string;
  timeSlot: string;
  createdAt: string;
}

export default function OfflinePage() {
  const { success, warning } = useToast();
  const [checking, setChecking] = useState(false);
  const [offlineBookings, setOfflineBookings] = useState<OfflineBooking[]>([]);

  // Load offline bookings stored in LocalStorage sync queue
  useEffect(() => {
    try {
      const stored = localStorage.getItem("offline_bookings");
      if (stored) {
        setOfflineBookings(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Failed to retrieve offline booking queue:", e);
    }
  }, []);

  const handleRetryConnection = () => {
    setChecking(true);
    
    setTimeout(() => {
      setChecking(false);
      if (typeof navigator !== "undefined" && navigator.onLine) {
        success("Internet connection restored! Syncing database...");
        window.location.href = "/dashboard";
      } else {
        warning("You are still offline. Please check your network adapters.");
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center p-4 text-left font-sans">
      
      {/* Dynamic ambient lighting backdrop flare */}
      <div className="absolute top-0 left-0 right-0 -z-50 min-h-screen overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-neon-purple/5 blur-[150px] opacity-40 animate-glow" />
        <div className="absolute top-1/3 -right-40 w-[600px] h-[600px] rounded-full bg-neon-cyan/5 blur-[150px] opacity-30" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full"
      >
        <GlassCard
          glowColor="purple"
          interactive={false}
          className="border border-white/5 bg-black/90 p-8 space-y-6 text-center shadow-glass-glow shadow-[0_0_30px_rgba(162,28,175,0.1)]"
        >
          {/* Glowing offline Wifi icon emblem */}
          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-500 to-rose-500 blur-[8px] opacity-40 animate-glow" />
            <div className="w-14 h-14 rounded-2xl bg-black/80 border border-white/10 text-rose-400 flex items-center justify-center relative">
              <WifiOff className="w-7 h-7 stroke-[2.2]" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold tracking-wide text-white">Connection Interrupted</h2>
            <p className="text-xs text-gray-500 font-light leading-relaxed max-w-xs mx-auto">
              AutoGlow Services is currently running in **Offline Mode**. Standard features are cached, and bookings will be saved locally.
            </p>
          </div>

          {/* Offline Booking Sync Queue list */}
          {offlineBookings.length > 0 && (
            <div className="space-y-3.5 border-t border-b border-white/[0.04] py-4.5 text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-neon-cyan flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                Offline Bookings Pending Sync ({offlineBookings.length})
              </span>

              <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1">
                {offlineBookings.map((bk) => (
                  <div
                    key={bk.id}
                    className="p-3 rounded-xl border border-white/[0.03] bg-[#050508]/80 text-[10px] font-mono leading-relaxed space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-gray-300 font-bold border-b border-white/[0.02] pb-1.5">
                      <span className="flex items-center gap-1">
                        <Car className="w-3 h-3 text-neon-purple shrink-0" />
                        {bk.serviceName}
                      </span>
                      <span className="text-white">KES {bk.totalAmount}</span>
                    </div>

                    <div className="flex items-center justify-between text-gray-500 font-semibold">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gray-500 shrink-0" />
                        {bk.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-500 shrink-0" />
                        {bk.timeSlot}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Retry control */}
          <div className="pt-2">
            <button
              onClick={handleRetryConnection}
              disabled={checking}
              className={cn(
                "w-full h-11 text-xs font-bold rounded-xl border transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer",
                checking
                  ? "bg-white/[0.01] border-white/[0.05] text-gray-500"
                  : "bg-gradient-to-r from-neon-purple to-neon-pink border-transparent text-white shadow-lg hover:shadow-neon-pink/10 hover:brightness-110 active:scale-[0.98]"
              )}
            >
              <RefreshCw className={cn("w-3.5 h-3.5", checking && "animate-spin")} />
              {checking ? "Testing adaptor states..." : "Verify Connection State"}
            </button>
          </div>

          <div className="text-[9px] text-gray-600 font-medium font-mono uppercase tracking-widest pt-1 flex items-center justify-center gap-1 select-none">
            <Sparkles className="w-3 h-3" />
            AutoGlow PWA Engine
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
