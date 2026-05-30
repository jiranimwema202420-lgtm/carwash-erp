"use client";

import React, { useState, useEffect } from "react";
import { GlassCard } from "../shared/GlassCard";
import { Terminal, RefreshCw, CheckCircle2, UserCheck, ShieldAlert, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { subscribeToBookings } from "@/lib/firebase/realtime";


interface LogItem {
  id: string;
  time: string;
  event: string;
  details?: string;
  status: "success" | "warning" | "info" | "error";
}

export function ActivityFeed() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    setLoading(true);
    // Subscribe to all bookings across the platform to compile the cluster timeline
    const unsubscribe = subscribeToBookings(user.uid, "staff", (allBookings) => {
      const mappedLogs: LogItem[] = [];

      allBookings.forEach((b) => {
        const timeStr = new Date(b.updatedAt || b.createdAt).toLocaleTimeString([], { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });
        const dateStr = new Date(b.createdAt).toLocaleDateString([], { 
          month: 'short', 
          day: 'numeric' 
        });

        // 1. Scheduled pass event
        mappedLogs.push({
          id: `l-sched-${b.id}`,
          time: timeStr,
          event: `Pass Scheduled: ${b.id.toUpperCase()}`,
          details: `Client: ${b.customerName} (${dateStr})`,
          status: "info"
        });

        // 2. Scan check-in event
        if (b.status === "in-progress" || b.status === "completed") {
          mappedLogs.push({
            id: `l-check-${b.id}`,
            time: new Date(b.updatedAt || b.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit' 
            }),
            event: "Gate Scan Checked In",
            details: `Verified QR signature for ${b.customerName}`,
            status: "success"
          });
        }

        // 3. Detailing shifts completion event
        if (b.status === "completed") {
          mappedLogs.push({
            id: `l-comp-${b.id}`,
            time: new Date(b.updatedAt || b.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit' 
            }),
            event: "Detailing shift complete",
            details: `Job marked finished: ${b.id.toUpperCase()}`,
            status: "success"
          });
        }

        // 4. Voided pass event
        if (b.status === "cancelled") {
          mappedLogs.push({
            id: `l-void-${b.id}`,
            time: new Date(b.updatedAt || b.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit' 
            }),
            event: "Pass reservation cancelled",
            details: `Voided scheduler: ${b.id.toUpperCase()}`,
            status: "warning"
          });
        }
      });

      // Sort logs dynamically: newest events first (newest IDs/dates)
      mappedLogs.sort((a, b) => b.id.localeCompare(a.id));
      
      setLogs(mappedLogs.slice(0, 6));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const getStatusIcon = (status: LogItem["status"]) => {
    switch (status) {
      case "success":
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case "info":
        return <UserCheck className="w-3.5 h-3.5 text-neon-cyan" />;
      case "warning":
        return <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />;
      case "error":
        return <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />;
    }
  };

  return (
    <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-5 text-left h-full">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
          <Terminal className="w-4.5 h-4.5 text-neon-purple shrink-0" />
          Live Cluster timeline
        </h3>
        <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400 animate-pulse bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 flex items-center gap-1">
          <RefreshCw className={cn("w-2.5 h-2.5", loading && "animate-spin")} />
          {loading ? "Syncing..." : "Live Sync"}
        </span>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 className="w-6 h-6 text-neon-purple animate-spin" />
          <span className="text-[10px] text-gray-500 font-light font-mono uppercase">Reading timelines...</span>
        </div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2 text-center">
          <p className="text-xs text-gray-500 font-light">No cluster timelines recorded in the system.</p>
        </div>
      ) : (
        /* Timeline entries */
        <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-3 text-[10px] font-mono leading-relaxed"
            >
              {/* Timeline indicator node */}
              <div className="flex flex-col items-center shrink-0 mt-1">
                <div className="p-1 rounded-full bg-white/[0.02] border border-white/[0.04]">
                  {getStatusIcon(log.status)}
                </div>
                <div className="w-px h-10 bg-white/[0.04] mt-1 group-last:hidden" />
              </div>

              {/* Content card */}
              <div className="flex-1 p-3 rounded-xl border border-white/[0.02] bg-[#050508]/60 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-gray-500 font-bold">{log.time}</span>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-[8px] font-black uppercase border",
                      log.status === "success"
                        ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10"
                        : log.status === "warning"
                        ? "bg-amber-500/5 text-amber-400 border-amber-500/10"
                        : "bg-cyan-500/5 text-neon-cyan border-cyan-500/10"
                    )}
                  >
                    {log.status}
                  </span>
                </div>
                <p className="text-gray-300 font-semibold leading-snug">{log.event}</p>
                {log.details && <p className="text-gray-500 font-medium">{log.details}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

export default ActivityFeed;
