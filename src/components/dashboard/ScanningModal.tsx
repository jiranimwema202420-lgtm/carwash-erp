"use client";

import React, { useState, useEffect, useCallback } from "react";
import { GlassCard } from "../shared/GlassCard";
import { GradientButton } from "../shared/GradientButton";
import { QrCode, Scan, X, CheckCircle2, ShieldAlert, KeyRound, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTickets } from "@/hooks/useTickets";
import { useToast } from "@/providers/ToastProvider";
import { getAllDocsFromCol } from "@/lib/firebase/firestore";
import { Booking, Ticket } from "@/types/models";

interface ScanningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess?: () => void;
}

export function ScanningModal({ isOpen, onClose, onScanSuccess }: ScanningModalProps) {
  const { validateAndProcessScan } = useTickets();
  const { error } = useToast();
  
  const [scanningState, setScanningState] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [scannedTicketId, setScannedTicketId] = useState("");
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [manualCode, setManualCode] = useState("");
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const fetchActiveBookings = useCallback(async () => {
    setLoadingBookings(true);
    try {
      const fetched = await getAllDocsFromCol<Booking>("bookings");
      // Filter for active bookings (scheduled or in-progress)
      const active = fetched.filter((b) => b.status === "scheduled" || b.status === "in-progress");
      setActiveBookings(active);
    } catch (err) {
      console.error("Failed to load active bookings:", err);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchActiveBookings();
      setScanningState("idle");
      setScannedTicketId("");
      setManualCode("");
      setErrorMessage("");
    }
  }, [isOpen, fetchActiveBookings]);

  const startScan = async (bookingId: string) => {
    setScanningState("scanning");
    setErrorMessage("");
    
    try {
      const allTickets = await getAllDocsFromCol<Ticket>("tickets");
      const ticketObj = allTickets.find((t) => t.bookingId === bookingId);
      
      if (!ticketObj) {
        setScanningState("error");
        setErrorMessage("No active ticketing pass was generated for this booking.");
        error("No active ticketing pass found.");
        return;
      }

      setScannedTicketId(ticketObj.qrCodeString);
      
      // Simulate scanning laser sweep
      setTimeout(async () => {
        const res = await validateAndProcessScan(ticketObj.qrCodeString);
        if (res.success) {
          setScanningState("success");
          fetchActiveBookings();
          if (onScanSuccess) onScanSuccess();
        } else {
          setScanningState("error");
          setErrorMessage(res.validation?.reason || "Ticket verification signature mismatch.");
        }
      }, 1600);

    } catch (err) {
      console.error("Scanning error:", err);
      setScanningState("error");
      setErrorMessage("System validation error occurred.");
    }
  };

  const handleManualVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;

    setScannedTicketId(manualCode);
    setScanningState("scanning");
    setErrorMessage("");
    
    setTimeout(async () => {
      const res = await validateAndProcessScan(manualCode);
      if (res.success) {
        setScanningState("success");
        setManualCode("");
        fetchActiveBookings();
        if (onScanSuccess) onScanSuccess();
      } else {
        setScanningState("error");
        setErrorMessage(res.validation?.reason || "Invalid QR check-in signature code.");
      }
    }, 1600);
  };

  const resetScanner = () => {
    setScanningState("idle");
    setScannedTicketId("");
    setManualCode("");
    setErrorMessage("");
    fetchActiveBookings();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          {/* Backdrop Frosted Screen */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: "spring", stiffness: 350, damping: 26 }}
            className="relative w-full max-w-md z-10"
          >
            <GlassCard
              glowColor="cyan"
              interactive={false}
              className="border border-white/10 bg-black/80 p-8 space-y-6 text-center shadow-glass-glow shadow-[0_0_30px_rgba(0,240,255,0.15)]"
            >
              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/[0.02] border border-white/[0.05] text-gray-500 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Title Section */}
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white tracking-wide flex items-center justify-center gap-1.5">
                  <Scan className="w-5 h-5 text-neon-cyan animate-pulse" />
                  Technician Scanner Console
                </h3>
                <p className="text-[10px] text-gray-500 font-light">
                  Simulate QR scans or manually input checking signatures to verify jobs.
                </p>
              </div>

              {/* Scanning viewport animations */}
              <div className="w-44 h-44 mx-auto bg-black rounded-2xl border border-white/[0.05] relative overflow-hidden flex items-center justify-center shadow-inner">
                {/* Visual Scanner corners */}
                <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-neon-cyan" />
                <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-neon-cyan" />
                <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-neon-cyan" />
                <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-neon-cyan" />

                {scanningState === "idle" && (
                  <QrCode className="w-20 h-20 text-gray-700 stroke-[1.2]" />
                )}

                {scanningState === "scanning" && (
                  <>
                    <QrCode className="w-20 h-20 text-neon-cyan/40 animate-pulse stroke-[1.2]" />
                    {/* Glowing Laser Sweep Line */}
                    <motion.div
                      initial={{ top: "15%" }}
                      animate={{ top: "80%" }}
                      transition={{ duration: 0.9, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
                      className="absolute left-4 right-4 h-0.5 bg-neon-cyan shadow-[0_0_10px_#00f0ff]"
                    />
                  </>
                )}

                {scanningState === "success" && (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <CheckCircle2 className="w-14 h-14 text-emerald-400" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
                      Access Granted
                    </span>
                  </motion.div>
                )}

                {scanningState === "error" && (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="flex flex-col items-center gap-2 px-3 text-center"
                  >
                    <ShieldAlert className="w-12 h-12 text-rose-500 animate-bounce" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-rose-500">
                      Access Denied
                    </span>
                  </motion.div>
                )}
              </div>

              {/* Action panels depending on status */}
              <div className="space-y-4">
                {scanningState === "idle" && (
                  <div className="space-y-4">
                    {/* Manual Input Code */}
                    <form onSubmit={handleManualVerify} className="flex gap-2">
                      <div className="relative flex-1">
                        <KeyRound className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Manual QR Pass ID..."
                          value={manualCode}
                          onChange={(e) => setManualCode(e.target.value)}
                          className="w-full h-9 pl-9 pr-3 rounded-lg bg-white/[0.02] border border-white/10 text-white text-[11px] placeholder-gray-600 focus:outline-none focus:border-neon-cyan/40 transition-all font-mono"
                        />
                      </div>
                      <GradientButton
                        variant="cyan"
                        type="submit"
                        disabled={!manualCode.trim()}
                        className="h-9 px-4 text-[10px] font-bold cursor-pointer"
                      >
                        Verify
                      </GradientButton>
                    </form>

                    {/* Perforation line */}
                    <div className="border-t border-dashed border-white/5 my-1" />

                    <span className="text-[8.5px] font-extrabold uppercase tracking-widest text-gray-500 block text-left">
                      Scheduled Active Queue
                    </span>

                    {loadingBookings ? (
                      <div className="flex items-center justify-center py-4">
                        <Loader2 className="w-5 h-5 text-neon-cyan animate-spin" />
                      </div>
                    ) : (
                      <div className="max-h-28 overflow-y-auto space-y-2 pr-1">
                        {activeBookings.map((b) => (
                          <div
                            key={b.id}
                            onClick={() => startScan(b.id)}
                            className="p-2.5 rounded-xl border border-white/[0.03] bg-white/[0.01] hover:bg-white/[0.03] hover:border-neon-cyan/30 text-left flex items-center justify-between gap-4 cursor-pointer transition-all duration-300 group"
                          >
                            <div className="flex flex-col text-left">
                              <span className="text-[10px] font-bold text-white leading-none mb-1 group-hover:text-neon-cyan">
                                {b.id.toUpperCase()} • {b.customerName}
                              </span>
                              <span className="text-[8px] text-gray-500 font-mono">
                                Date: {b.date} • {b.timeSlot}
                              </span>
                            </div>
                            <span className="text-[9px] font-black font-mono text-neon-cyan uppercase">
                              Simulate
                            </span>
                          </div>
                        ))}

                        {activeBookings.length === 0 && (
                          <p className="text-[10px] text-gray-600 font-light py-2">
                            No scheduled active details available in queue to scan.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {scanningState === "scanning" && (
                  <div className="space-y-1 animate-pulse">
                    <p className="text-xs font-semibold text-white">Analyzing Smart Signature...</p>
                    <span className="text-[9px] text-neon-cyan font-mono block">
                      Verifying ticket ID: {scannedTicketId}
                    </span>
                  </div>
                )}

                {scanningState === "error" && (
                  <div className="p-3 rounded-lg bg-rose-950/10 border border-rose-500/10 text-[10px] text-rose-400 font-medium">
                    {errorMessage}
                  </div>
                )}

                {(scanningState === "success" || scanningState === "error") && (
                  <GradientButton
                    variant="glass"
                    onClick={resetScanner}
                    className="w-full h-10 text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    Reset Technician Scanner
                  </GradientButton>
                )}
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default ScanningModal;
