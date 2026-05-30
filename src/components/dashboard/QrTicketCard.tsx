"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Ticket, Booking } from "@/types/models";
import { GlassCard } from "../shared/GlassCard";
import { GradientButton } from "../shared/GradientButton";
import { downloadTicketPDF } from "@/lib/pdfGenerator";
import { 
  Printer, 
  Download, 
  CalendarDays, 
  Clock, 
  User, 
  Sparkles,
  CheckCircle2, 
  ShieldAlert, 
  AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";

interface QrTicketCardProps {
  ticket: Ticket;
  booking: Booking;
  serviceName: string;
  onCancel?: () => void;
}

export function QrTicketCard({ ticket, booking, serviceName, onCancel }: QrTicketCardProps) {
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setDownloading(true);
    try {
      await downloadTicketPDF({
        booking,
        ticket,
        serviceName
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    if (typeof window === "undefined") return;

    // Create a custom print window with clean printable receipt
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(ticket.qrCodeString)}`;
    
    printWindow.document.write(`
      <html>
        <head>
          <title>AutoGlow Ticket Pass - ${booking.id.toUpperCase()}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              color: #111827;
              margin: 0;
              padding: 40px;
              display: flex;
              justify-content: center;
            }
            .ticket-card {
              border: 2px solid #e5e7eb;
              border-radius: 20px;
              width: 500px;
              padding: 30px;
              background: #fff;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            .header {
              border-bottom: 2px dashed #e5e7eb;
              padding-bottom: 20px;
              margin-bottom: 20px;
              text-align: center;
            }
            .brand {
              font-size: 24px;
              font-weight: 800;
              letter-spacing: 1px;
              margin: 0;
            }
            .subtitle {
              font-size: 10px;
              color: #6b7280;
              font-weight: 700;
              margin: 5px 0 0 0;
            }
            .ref {
              font-size: 18px;
              font-weight: 700;
              color: #06b6d4;
              margin: 10px 0 0 0;
            }
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              font-size: 13px;
              margin-bottom: 20px;
            }
            .info-label {
              font-size: 9px;
              color: #6b7280;
              font-weight: bold;
              margin-bottom: 2px;
            }
            .info-value {
              font-weight: 700;
            }
            .qr-section {
              text-align: center;
              padding: 20px 0;
              background: #f9fafb;
              border-radius: 12px;
              margin-bottom: 20px;
            }
            .qr-code {
              width: 180px;
              height: 180px;
              margin-bottom: 10px;
            }
            .qr-text {
              font-family: monospace;
              font-size: 11px;
              font-weight: bold;
              color: #111827;
            }
            .terms {
              font-size: 9px;
              color: #9ca3af;
              line-height: 1.4;
              text-align: center;
            }
            @media print {
              body { padding: 0; }
              .ticket-card { border: none; box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="ticket-card">
            <div class="header">
              <div class="brand">AUTOGLOW SERVICES</div>
              <div class="subtitle">OFFICIAL SMART PASS</div>
              <div class="ref">${booking.id.toUpperCase()}</div>
            </div>
            
            <div class="info-grid">
              <div>
                <div class="info-label">CLIENT NAME</div>
                <div class="info-value">${booking.customerName}</div>
              </div>
              <div>
                <div class="info-label">TELEPHONE</div>
                <div class="info-value">${booking.phoneNumber || "Not provided"}</div>
              </div>
              <div style="grid-column: span 2">
                <div class="info-label">SERVICE PACKAGE</div>
                <div class="info-value">${serviceName}</div>
              </div>
              <div style="grid-column: span 2">
                <div class="info-label">DATE & TIMING SLOT</div>
                <div class="info-value">${booking.date} at ${booking.timeSlot}</div>
              </div>
            </div>
            
            <div class="qr-section">
              <img class="qr-code" src="${qrUrl}" alt="QR code" />
              <div class="qr-text">${ticket.qrCodeString}</div>
            </div>
            
            <div class="terms">
              Scan this QR code against facility gate terminals at Kamulu or Brookshine entrances for automatic gate barrier verification checks. Show this pass to your assigned detailing crew leader.
            </div>
          </div>
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getStatusConfig = () => {
    switch (ticket.status) {
      case "active":
        return {
          glow: "cyan" as const,
          badgeClass: "bg-emerald-500/5 text-emerald-400 border-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.08)]",
          label: "Active Pass",
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
        };
      case "used":
        return {
          glow: "purple" as const,
          badgeClass: "bg-purple-500/5 text-purple-400 border-purple-500/15",
          label: "Used Pass",
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
        };
      case "expired":
        return {
          glow: "none" as const,
          badgeClass: "bg-amber-500/5 text-amber-400 border-amber-500/15",
          label: "Expired Pass",
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        };
      case "cancelled":
        return {
          glow: "none" as const,
          badgeClass: "bg-rose-500/5 text-rose-400 border-rose-500/15",
          label: "Cancelled",
          icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
        };
      default:
        return {
          glow: "cyan" as const,
          badgeClass: "bg-emerald-500/5 text-emerald-400 border-emerald-500/15",
          label: "Active Pass",
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        };
    }
  };

  const statusConfig = getStatusConfig();
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(ticket.qrCodeString)}`;

  return (
    <motion.div
      initial={{ scale: 0.96, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="w-full max-w-sm"
    >
      <div className="relative group">
        {/* Perforated ticket styling container */}
        <GlassCard
          interactive={false}
          glowColor={statusConfig.glow}
          className="border border-white/5 bg-black/60 shadow-glass-glow p-0 relative overflow-hidden flex flex-col w-full"
        >
          {/* Top segment: Details */}
          <div className="p-6 pb-4 space-y-4 text-left">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black tracking-widest text-neon-cyan uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-neon-cyan animate-pulse" />
                AutoGlow Pass
              </span>
              <span className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border flex items-center gap-1 ${statusConfig.badgeClass}`}>
                {statusConfig.icon}
                {statusConfig.label}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[8px] font-mono text-gray-500 uppercase">Booking ID</span>
              <h4 className="text-base font-black text-white leading-none uppercase font-mono tracking-wide">
                {booking.id}
              </h4>
            </div>

            <div className="space-y-1.5 text-left border-t border-white/[0.04] pt-3 mt-1">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-gray-500" />
                <span className="text-xs font-bold text-white">{booking.customerName}</span>
              </div>
              
              <div className="flex items-center justify-between text-[11px] text-gray-400 font-medium">
                <div className="flex items-center gap-1 font-mono uppercase">
                  <CalendarDays className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
                  {booking.date}
                </div>
                <div className="flex items-center gap-1 font-mono">
                  <Clock className="w-3.5 h-3.5 text-neon-cyan shrink-0" />
                  {booking.timeSlot}
                </div>
              </div>

              <div className="text-[10px] text-gray-400 mt-2.5 bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-xl font-light">
                <span className="font-semibold text-white block text-xs leading-none mb-1">{serviceName}</span>
                Gate checks & detailing session entry code.
              </div>
            </div>
          </div>

          {/* Ticket Perforation Dashed Separator */}
          <div className="relative h-4 flex items-center w-full">
            {/* Left notch circle */}
            <div className="absolute -left-2 w-4 h-4 bg-[#0a0a0c] border-r border-white/5 rounded-full z-10" />
            {/* Right notch circle */}
            <div className="absolute -right-2 w-4 h-4 bg-[#0a0a0c] border-l border-white/5 rounded-full z-10" />
            {/* Horizontal Perforated dash line */}
            <div className="w-full border-t border-dashed border-white/10 mx-3" />
          </div>

          {/* Bottom segment: QR Code Scanner frame & Actions */}
          <div className="p-6 pt-2 pb-6 space-y-5 text-center flex flex-col items-center">
            {/* Glowing animated QR border frame */}
            <div className="p-4 rounded-2xl bg-black border border-white/[0.04] w-40 h-40 flex items-center justify-center relative shadow-inner mx-auto group-hover:border-neon-cyan/20 transition-all duration-300">
              <div className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-neon-cyan" />
              <div className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-neon-cyan" />
              <div className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 border-neon-cyan" />
              <div className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 border-neon-cyan" />
              
              {/* Blur backdrop behind QR */}
              {ticket.status !== "active" && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] rounded-2xl z-20 flex flex-col items-center justify-center p-4">
                  <ShieldAlert className={`w-8 h-8 ${ticket.status === "cancelled" ? "text-rose-500" : "text-amber-400"} animate-pulse`} />
                  <span className="text-[8px] font-black tracking-widest uppercase mt-1 text-gray-400">
                    {ticket.status === "used" ? "CHECKED IN" : ticket.status}
                  </span>
                </div>
              )}

              <Image 
                src={qrUrl} 
                alt="Gate entry QR code" 
                width={112}
                height={112}
                unoptimized
                className="w-28 h-28 opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 z-10"
                aria-label={`Gate check-in pass QR code for ticket ${ticket.qrCodeString}`}
              />
            </div>

            <div className="space-y-1">
              <span className="text-[7.5px] font-mono tracking-widest text-gray-500 uppercase block">Digital Code pass</span>
              <span className="text-[10px] font-black text-white font-mono">{ticket.qrCodeString}</span>
            </div>

            {/* Action Bar */}
            <div className="grid grid-cols-2 gap-3 w-full shrink-0">
              <GradientButton
                variant="glass"
                onClick={handlePrint}
                className="h-9 text-[9px] font-bold cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Pass
              </GradientButton>

              <GradientButton
                variant="glass"
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="h-9 text-[9px] font-bold cursor-pointer flex items-center justify-center gap-1.5"
              >
                {downloading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                PDF Ticket
              </GradientButton>
            </div>

            {/* Support cancellation if active & scheduled */}
            {ticket.status === "active" && booking.status === "scheduled" && onCancel && (
              <button
                onClick={onCancel}
                className="text-[8px] font-black tracking-wider uppercase text-rose-500/60 hover:text-rose-400 cursor-pointer pt-1 transition-colors"
              >
                Cancel Reservation & Void Pass
              </button>
            )}
          </div>
        </GlassCard>
      </div>
    </motion.div>
  );
}

export default QrTicketCard;
