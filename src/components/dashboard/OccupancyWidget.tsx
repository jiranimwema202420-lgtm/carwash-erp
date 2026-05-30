"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "../shared/GlassCard";
import { cn } from "@/lib/utils";
import { SquareDot, Loader2, User, ChevronRight } from "lucide-react";
import { useRealtimeParking } from "@/hooks/useRealtimeParking";
import { useStore } from "@/store/useStore";
import { useRole } from "@/hooks/useRole";
import { useToast } from "@/providers/ToastProvider";
import { addDocToCol } from "@/lib/firebase/firestore";
import { logger } from "@/lib/observability/logger";
import { ParkingSlot, Notification } from "@/types/models";

export function OccupancyWidget() {
  const [activeLocation, setActiveLocation] = useState<"kilimani" | "runda">("kilimani");
  const { getSlotsByLocation, loading, allocateSlotToBooking, releaseSlot } = useRealtimeParking();
  const { bookings, fetchBookings, updateBookingStatus } = useStore();
  const { isAdmin } = useRole();
  const { success, error } = useToast();

  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);

  // Fetch bookings on mount if user is admin
  useEffect(() => {
    if (isAdmin) {
      fetchBookings().catch((err) => console.error("Error fetching bookings:", err));
    }
  }, [isAdmin, fetchBookings]);

  const currentSlots = getSlotsByLocation(activeLocation);
  const occupiedCount = currentSlots.filter((s) => s.status === "occupied").length;
  const reservedCount = currentSlots.filter((s) => s.status === "reserved").length;
  const availableCount = currentSlots.filter((s) => s.status === "available").length;

  const totalSlots = currentSlots.length || 1;
  const occupancyRate = Math.round(((occupiedCount + reservedCount) / totalSlots) * 100);

  // Scheduled bookings from Zustand store
  const scheduledBookings = bookings.filter(
    (b) => (b.status as string) === "scheduled" || b.status === "pending"
  );

  const getStatusStyles = (status: ParkingSlot["status"]) => {
    switch (status) {
      case "available":
        return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.08)] hover:bg-emerald-500/20";
      case "occupied":
        return "bg-cyan-500/10 text-neon-cyan border border-neon-cyan/20 shadow-[0_0_8px_rgba(0,240,255,0.08)] hover:bg-neon-cyan/20";
      case "reserved":
        return "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_8px_rgba(245,158,11,0.08)] hover:bg-amber-500/20";
    }
  };

  return (
    <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-6 text-left">
      {/* Title Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <SquareDot className="w-4.5 h-4.5 text-neon-cyan shrink-0" />
          <div className="flex flex-col">
            <h3 className="text-sm font-bold text-white tracking-wide">Smart Parking Slots</h3>
            <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
              Live bay reservation occupancy
            </span>
          </div>
        </div>

        {/* Location Toggle */}
        <div className="p-0.5 rounded-lg bg-black/40 border border-white/[0.04] flex items-center gap-1 self-start">
          <button
            onClick={() => setActiveLocation("kilimani")}
            className={cn(
              "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all cursor-pointer",
              activeLocation === "kilimani"
                ? "bg-white/[0.04] text-white border border-white/[0.06]"
                : "text-gray-500 hover:text-gray-300"
            )}
          >
            Kamulu
          </button>
          <button
            onClick={() => setActiveLocation("runda")}
            className={cn(
              "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all cursor-pointer",
              activeLocation === "runda"
                ? "bg-white/[0.04] text-white border border-white/[0.06]"
                : "text-gray-500 hover:text-gray-300"
            )}
          >
            Brookshine
          </button>
        </div>
      </div>

      {/* Analytical Occupancy Bar */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold font-mono uppercase">
          <span>Occupancy Index</span>
          <span className="text-white">{occupancyRate}% Full</span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/[0.02] border border-white/[0.04] overflow-hidden relative shadow-inner">
          <div
            style={{ width: `${occupancyRate}%` }}
            className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full transition-all duration-700 ease-out"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-10 gap-3 border border-white/[0.02] bg-black/20 rounded-2xl">
          <Loader2 className="w-6 h-6 text-neon-cyan animate-spin" />
          <span className="text-[10px] text-gray-500 font-light font-mono uppercase">Syncing smart bays...</span>
        </div>
      ) : isAdmin ? (
        /* Split Layout for Admins */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Side (Sidebar): Scrolling list of active scheduled bookings */}
          <div className="lg:col-span-1 bg-black/40 border border-white/[0.06] rounded-xl p-4 flex flex-col h-[320px]">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 mb-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-neon-purple" />
                Schedules
              </span>
              <span className="px-2 py-0.5 rounded-full bg-neon-purple/20 text-neon-purple text-[9px] font-mono font-bold">
                {scheduledBookings.length}
              </span>
            </div>

            <div className="overflow-y-auto flex-1 space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-white/[0.05]">
              {scheduledBookings.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <span className="text-[9px] text-gray-600 font-mono uppercase tracking-wider">No bookings available</span>
                </div>
              ) : (
                scheduledBookings.map((booking) => (
                  <div
                    key={booking.id}
                    draggable="true"
                    onDragStart={(e: React.DragEvent) => {
                      e.dataTransfer.setData("bookingId", booking.id);
                      e.dataTransfer.setData("customerName", booking.customerName);
                    }}
                    className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.06] active:scale-[0.98] transition-all cursor-grab flex flex-col gap-1 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black text-white truncate max-w-[100px]">
                        {booking.customerName}
                      </span>
                      <span className="text-[8px] font-mono text-neon-cyan shrink-0">{booking.time || "Pending"}</span>
                    </div>
                    {booking.vehicleModel && (
                      <span className="text-[8px] text-gray-500 font-medium truncate">
                        {booking.vehicleModel}
                      </span>
                    )}
                    <div className="flex items-center justify-between text-[8px] font-bold text-gray-400 mt-1 border-t border-white/[0.02] pt-1">
                      <span className="truncate max-w-[90px]">{booking.serviceType}</span>
                      <ChevronRight className="w-2.5 h-2.5 text-gray-500" />
                    </div>
                  </div>
                ))
              )}
            </div>
            <span className="text-[8px] text-gray-500 font-mono text-center pt-2 mt-2 border-t border-white/[0.04] uppercase tracking-wider">
              Drag onto bay to allocate
            </span>
          </div>

          {/* Right Side: The Detailing Bays Grid */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {currentSlots.map((slot) => {
                const isDragOver = dragOverSlotId === slot.id;
                return (
                  <motion.div
                    key={slot.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlotId(slot.id);
                    }}
                    onDragLeave={() => {
                      setDragOverSlotId(null);
                    }}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setDragOverSlotId(null);
                      const bookingId = e.dataTransfer.getData("bookingId");
                      const customerName = e.dataTransfer.getData("customerName");
                      if (bookingId) {
                        try {
                          await allocateSlotToBooking(slot.id, "occupied", bookingId);
                          updateBookingStatus(bookingId, "in-progress");
                          success(`Successfully allocated Bay ${slot.bayNumber} to ${customerName || "booking"}`);
                        } catch (err) {
                          console.error(err);
                          error("Failed to allocate bay.");
                        }
                      }
                    }}
                    onClick={() => setSelectedSlot(slot)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      "p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all duration-300 cursor-pointer border",
                      getStatusStyles(slot.status),
                      isDragOver && "border-neon-cyan bg-cyan-500/20 scale-[1.03] shadow-[0_0_15px_rgba(0,240,255,0.3)]"
                    )}
                  >
                    <span className="text-[11px] font-black tracking-wide font-mono uppercase text-white">
                      {slot.bayNumber}
                    </span>
                    <span className="text-[8px] font-black uppercase tracking-widest leading-none opacity-80">
                      {slot.status}
                    </span>
                    {slot.currentBookingId && (
                      <span className="text-[7.5px] text-gray-400 font-mono truncate max-w-[120px] mt-1 border-t border-white/[0.05] pt-1 w-full text-center">
                        Ref: {slot.currentBookingId.slice(-6).toUpperCase()}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Main Grid mapping bays for non-admins */
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {currentSlots.map((slot) => (
            <div
              key={slot.id}
              className={cn(
                "p-3 rounded-xl flex flex-col items-center justify-center gap-2 transition-all duration-300",
                getStatusStyles(slot.status)
              )}
            >
              <span className="text-[10px] font-black tracking-wide font-mono uppercase text-white">
                {slot.bayNumber}
              </span>
              <span className="text-[8px] font-black uppercase tracking-widest leading-none opacity-80">
                {slot.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Legend Block */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[8px] font-bold tracking-widest uppercase border-t border-white/[0.03] pt-4 text-gray-500 font-mono">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          {availableCount} Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-cyan animate-pulse" />
          {occupiedCount} Occupied
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          {reservedCount} Reserved
        </span>
      </div>

      {/* Action Overlay Dialog */}
      <AnimatePresence>
        {selectedSlot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-card max-w-sm w-full p-6 border border-white/[0.08] bg-zinc-950/90 rounded-2xl space-y-6 text-left relative overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-bold text-white">Manage Bay {selectedSlot.bayNumber}</h4>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono">
                    Current Status: {selectedSlot.status}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedSlot(null)}
                  className="text-gray-400 hover:text-white text-xs font-mono px-2.5 py-1 rounded bg-white/[0.04] border border-white/[0.04] cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* Force Status Controls */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                  Force Status
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["available", "occupied", "reserved"] as const).map((status) => (
                    <button
                      key={status}
                      onClick={async () => {
                        try {
                          await allocateSlotToBooking(selectedSlot.id, status, selectedSlot.currentBookingId || "");
                          success(`Status forced to ${status} for Bay ${selectedSlot.bayNumber}`);
                          setSelectedSlot((prev) => prev ? { ...prev, status } : null);
                        } catch (err) {
                          console.error(err);
                          error(`Failed to update status to ${status}`);
                        }
                      }}
                      className={cn(
                        "py-2 px-3 rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer border transition-all duration-200",
                        selectedSlot.status === status
                          ? "bg-white/[0.08] text-white border-white/[0.2] shadow-inner"
                          : "bg-white/[0.01] text-gray-400 border-white/[0.04] hover:bg-white/[0.04]"
                      )}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unlink / Release Actions */}
              <div className="space-y-3 pt-2 border-t border-white/[0.06]">
                <div className="flex flex-col gap-2">
                  {selectedSlot.currentBookingId && (
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-gray-500 font-mono uppercase">Assigned Booking</span>
                        <span className="text-[11px] font-bold text-white font-mono">
                          {selectedSlot.currentBookingId.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            await releaseSlot(selectedSlot.id);
                            success(`Successfully unlinked slot ${selectedSlot.bayNumber}`);
                            setSelectedSlot((prev) => prev ? { ...prev, status: "available", currentBookingId: "" } : null);
                          } catch (err) {
                            console.error(err);
                            error("Failed to release slot assignment.");
                          }
                        }}
                        className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-md hover:bg-rose-500/20 transition-all cursor-pointer"
                      >
                        Unlink Booking
                      </button>
                    </div>
                  )}

                  {/* Dispatch Valet Command */}
                  <button
                    onClick={async () => {
                      try {
                        const bookingId = selectedSlot.currentBookingId || "manual-dispatch-valet";
                        // Trigger notification in Firestore
                        await addDocToCol<Notification>("notifications", {
                          userId: "technician-valet-instructions",
                          title: `Valet Dispatch: Bay ${selectedSlot.bayNumber}`,
                          message: `Technician assigned to prep and relocate vehicle linked to booking ${bookingId} to Detail Bay ${selectedSlot.bayNumber}.`,
                          read: false,
                          createdAt: new Date().toISOString()
                        });

                        // Log telemetry event in 'logs' collection using our logger
                        await logger.info(
                          "booking",
                          `Valet Command Dispatched: Technician instructions generated for Bay ${selectedSlot.bayNumber} (Booking Ref: ${bookingId.slice(-6).toUpperCase()})`,
                          { slotId: selectedSlot.id, bookingId }
                        );

                        success(`Valet instructions successfully dispatched for Bay ${selectedSlot.bayNumber}!`);
                      } catch (err) {
                        console.error("Valet Dispatch error:", err);
                        error("Failed to dispatch valet instructions.");
                      }
                    }}
                    className="w-full py-2.5 text-[9px] font-black uppercase tracking-widest text-center text-black bg-neon-cyan border border-neon-cyan rounded-lg hover:bg-neon-cyan/80 active:scale-[0.99] transition-all cursor-pointer shadow-[0_0_12px_rgba(0,240,255,0.2)]"
                  >
                    Dispatch Valet Command
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

export default OccupancyWidget;
