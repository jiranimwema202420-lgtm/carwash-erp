/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { GradientButton } from "@/components/shared/GradientButton";
import { useToast } from "@/providers/ToastProvider";
import { subscribeToLogs } from "@/lib/firebase/realtime";
import { LogEntry, LogLevel, LogCategory, logger } from "@/lib/observability/logger";
import { cn } from "@/lib/utils";
import { deleteDocById } from "@/lib/firebase/firestore";
import { useRenderTracking } from "@/hooks/useMonitoring";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import {
  Terminal,
  Activity,
  Shield,
  Trash2,
  AlertCircle,
  Play,
  Search,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronDown
} from "lucide-react";

// Reusable custom tooltip matching the premium dark aesthetic
const TelemetryTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3.5 rounded-xl border border-white/10 bg-black/90 backdrop-blur-md shadow-glass-glow font-mono text-[9px] leading-relaxed text-left">
        <p className="text-white font-bold mb-1.5">{label}</p>
        {payload.map((pld: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pld.color || pld.fill }} />
              {pld.name}:
            </span>
            <span className="font-extrabold text-white">
              {pld.value} events
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminMonitoringPage() {
  // Track render statistics of this dashboard page
  useRenderTracking("AdminMonitoringPage");

  const { success, warning, error: notifyError } = useToast();

  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"all" | LogLevel>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | LogCategory>("all");
  
  // Expanded log viewer states for JSON inspection
  const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);

  // Subscribe to real-time logs tail from Firestore
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToLogs((fetchedLogs) => {
      setLogs(fetchedLogs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter logs reactively
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch = 
        log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.userId && log.userId.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesLevel = levelFilter === "all" || log.level === levelFilter;
      const matchesCategory = categoryFilter === "all" || log.category === categoryFilter;

      return matchesSearch && matchesLevel && matchesCategory;
    });
  }, [logs, searchQuery, levelFilter, categoryFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const total = logs.length;
    const errors = logs.filter(l => l.level === "error" || l.level === "critical").length;
    const warnings = logs.filter(l => l.level === "warning").length;
    const securityAlerts = logs.filter(l => l.category === "security").length;

    // Calculate simulated STK query speeds / average API latency
    const apiLogs = logs.filter(l => l.category === "api");
    const avgLatency = apiLogs.length > 0
      ? Math.round(apiLogs.reduce((acc, l) => {
          const details = typeof l.details === "object" && l.details !== null ? (l.details as Record<string, any>) : null;
          const latency = details?.latencyMs || details?.durationMs || 120;
          return acc + latency;
        }, 0) / apiLogs.length)
      : 135; // Standard Edge checkout timing fallback

    const errorRate = total > 0 ? Math.round((errors / total) * 100) : 0;

    return {
      total,
      errors,
      warnings,
      securityAlerts,
      avgLatency,
      errorRate
    };
  }, [logs]);

  // Recharts: Graph compilation of logs counts by categories over hours/days
  const chartData = useMemo(() => {
    const categories: Record<LogCategory, number> = {
      error: 0,
      api: 0,
      payment: 0,
      booking: 0,
      security: 0,
      system: 0
    };

    logs.forEach(log => {
      if (categories[log.category] !== undefined) {
        categories[log.category]++;
      }
    });

    return Object.keys(categories).map((catName) => ({
      name: catName.toUpperCase(),
      count: categories[catName as LogCategory]
    }));
  }, [logs]);

  // Simulation Triggers
  
  const triggerMockException = async () => {
    try {
      warning("Simulating client-side execution crash...");
      // Log boundary warning
      await logger.critical(
        "error",
        "Mock Boundary Crash: ReferenceError: dashboardState is not defined",
        {
          file: "dashboard/admin/monitoring/page.tsx",
          line: 218,
          col: 14,
          stack: "ReferenceError: dashboardState is not defined\n  at AdminMonitoringPage (page.tsx:218:14)\n  at RenderReactComponent (react-dom.js:142:9)"
        }
      );
      success("Simulated crash logged successfully.");
    } catch (err) {
      notifyError("Failed to trigger mock error.");
    }
  };

  const triggerMockMpesaFail = async () => {
    try {
      warning("Initiating simulated M-Pesa Express fail logs...");
      await logger.logPayment(
        "failed",
        `bk_sim_${Math.random().toString(36).substr(2, 6)}`,
        3500,
        {
          responseCode: "1032",
          responseDesc: "Request cancelled by user.",
          phoneNumber: "254712000333",
          checkoutRequestId: `ws_CO_${Math.random().toString(36).substr(2, 8).toUpperCase()}`
        }
      );
      success("Mock payment failure logged successfully.");
    } catch (err) {
      notifyError("Failed to trigger simulated payment failure.");
    }
  };

  const triggerMockRateLimit = async () => {
    try {
      warning("Simulating rate limiter violation event...");
      await logger.logSecurity(
        "API Rate Limiting violation for IP 192.168.100.42",
        {
          ip: "192.168.100.42",
          endpoint: "/api/mpesa/stkpush",
          requestsCount: 12,
          limit: 5,
          windowMs: 60000
        }
      );
      success("Limiter violation logged successfully.");
    } catch (err) {
      notifyError("Failed to trigger simulated security event.");
    }
  };

  const clearSandboxLogs = async () => {
    if (logs.length === 0) {
      warning("Observability database logs are already empty.");
      return;
    }

    const confirmClear = window.confirm("Are you sure you want to completely WIPE all sandboxed database logs? This action is irreversible.");
    if (!confirmClear) return;

    try {
      warning("Wiping sandbox database shards...");
      // Iterate and delete logs documents one by one
      for (const log of logs) {
        if (log.id) {
          await deleteDocById("logs", log.id);
        }
      }
      success("Observability database wiped clean!");
      setLogs([]);
    } catch (err) {
      notifyError("Failed to wipe telemetry records from database.");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin"]}>
      <div className="space-y-8 max-w-6xl select-none text-left font-sans">
        
        {/* Page Header */}
        <AnimatedContainer type="slide-up" delay={0.05} className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <SectionHeading
              badge="Observability"
              title="System Command Control"
              subtitle="Real-time telemetry, transaction flows, Sentry triggers, and global incident timelines."
            />
            
            <div className="flex items-center gap-3">
              <GradientButton
                variant="glass"
                className="h-10 text-[10px] font-bold cursor-pointer"
                onClick={clearSandboxLogs}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5 text-rose-500" />
                Flush Sandbox Logs
              </GradientButton>
            </div>
          </div>
        </AnimatedContainer>

        {/* Analytics Control Dashboard Cards */}
        <AnimatedContainer type="scale" delay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Incidents</span>
              <Activity className="w-4.5 h-4.5 text-neon-cyan animate-pulse" />
            </div>
            <h4 className="text-2xl font-black text-white font-mono leading-none">
              {loading ? "..." : metrics.total.toLocaleString()}
            </h4>
            <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider block mt-1">Live telemetry streams synced</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Telemetry Failures</span>
              <AlertCircle className="w-4.5 h-4.5 text-rose-500" />
            </div>
            <h4 className="text-2xl font-black text-rose-500 font-mono leading-none">
              {loading ? "..." : metrics.errors.toLocaleString()}
            </h4>
            <div className="flex items-center justify-between text-[8px] font-bold font-mono tracking-wider mt-1">
              <span className="text-gray-500 uppercase">Warning Warnings: {metrics.warnings}</span>
              <span className="bg-rose-500/10 px-1 py-0.2 rounded text-rose-400">{metrics.errorRate}% rate</span>
            </div>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Security Alerts</span>
              <Shield className="w-4.5 h-4.5 text-amber-400" />
            </div>
            <h4 className="text-2xl font-black text-amber-400 font-mono leading-none">
              {loading ? "..." : metrics.securityAlerts.toLocaleString()}
            </h4>
            <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider block mt-1">Permission violations & limit hits</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <div className="flex justify-between items-center text-gray-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Avg API Latency</span>
              <Clock className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <h4 className="text-2xl font-black text-emerald-400 font-mono leading-none">
              {metrics.avgLatency}ms
            </h4>
            <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider block mt-1">Checkout & queries response times</span>
          </GlassCard>
        </AnimatedContainer>

        {/* Dynamic simulator trigger board & diagnostic graph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Action Simulation Card */}
          <AnimatedContainer type="slide-up" delay={0.15} className="lg:col-span-4">
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-5 flex flex-col justify-between h-full">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                  <Cpu className="w-4.5 h-4.5 text-neon-purple" />
                  Observability Sandbox Simulator
                </h3>
                <p className="text-[9.5px] text-gray-500 leading-relaxed font-light">
                  Simulate core application failures, security events, and payment callbacks to verify self-healing boundaries and rules.
                </p>
              </div>

              <div className="space-y-3.5 pt-2">
                <button
                  onClick={triggerMockException}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-white/[0.03] bg-black/40 hover:border-white/[0.08] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-bold text-white leading-none">Throw Exception</span>
                      <span className="text-[8px] text-gray-500 mt-0.5">Captures uncaught React page crash</span>
                    </div>
                  </div>
                  <Play className="w-3 h-3 text-gray-500" />
                </button>

                <button
                  onClick={triggerMockMpesaFail}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-white/[0.03] bg-black/40 hover:border-white/[0.08] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-rose-400" />
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-bold text-white leading-none">M-Pesa STK Failure</span>
                      <span className="text-[8px] text-gray-500 mt-0.5">Logs a simulated declined payment callback</span>
                    </div>
                  </div>
                  <Play className="w-3 h-3 text-gray-500" />
                </button>

                <button
                  onClick={triggerMockRateLimit}
                  className="w-full flex items-center justify-between p-3 rounded-xl border border-white/[0.03] bg-black/40 hover:border-white/[0.08] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <div className="flex flex-col text-left">
                      <span className="text-[10px] font-bold text-white leading-none">Rate Limit Violation</span>
                      <span className="text-[8px] text-gray-500 mt-0.5">Simulate malicious user request floods</span>
                    </div>
                  </div>
                  <Play className="w-3 h-3 text-gray-500" />
                </button>
              </div>
            </GlassCard>
          </AnimatedContainer>

          {/* Incident Frequencies Chart */}
          <AnimatedContainer type="slide-up" delay={0.18} className="lg:col-span-8">
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-6 h-full flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-white/[0.04] pb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4.5 h-4.5 text-neon-cyan" />
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-white tracking-wide">Incident Distribution Shards</h3>
                    <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
                      Frequencies compiled by active operational categories
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full h-44 pr-1 mt-4">
                {logs.length === 0 ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-center bg-white/[0.01] border border-white/[0.03] rounded-2xl">
                    <Sparkles className="w-5 h-5 text-gray-600 animate-pulse" />
                    <span className="text-[10px] font-mono text-gray-500 font-light">System log index is dry. Run simulations to generate chart lines.</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
                      <XAxis
                        dataKey="name"
                        stroke="rgba(255,255,255,0.2)"
                        fontSize={8}
                        tickLine={false}
                        axisLine={false}
                        dy={8}
                      />
                      <YAxis
                        stroke="rgba(255,255,255,0.2)"
                        fontSize={8}
                        tickLine={false}
                        axisLine={false}
                        dx={-8}
                      />
                      <Tooltip content={<TelemetryTooltip />} cursor={{ fill: "rgba(255,255,255,0.02)" }} />
                      <Bar dataKey="count" name="Event Count" fill="#a21caf" radius={[4, 4, 0, 0]} maxBarSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </GlassCard>
          </AnimatedContainer>
        </div>

        {/* Live Logs Control Terminal */}
        <AnimatedContainer type="slide-up" delay={0.22}>
          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-6">
            
            {/* Terminal Top bar controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.04] pb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4.5 h-4.5 text-neon-purple animate-pulse" />
                <div className="flex flex-col text-left">
                  <h3 className="text-sm font-bold text-white tracking-wide">Live Observability Terminal</h3>
                  <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
                    Real-time transaction tails streaming via Firestore Snapshot
                  </span>
                </div>
              </div>

              {/* Levels & category search controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search logs message..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-8.5 pl-9 pr-4 rounded-lg bg-black/40 border border-white/[0.05] focus:border-neon-cyan/50 text-[10px] text-gray-300 focus:outline-none transition-all placeholder-gray-500 max-w-xs"
                  />
                </div>

                {/* Level selector dropdown */}
                <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-black/40 border border-white/[0.04]">
                  <span className="text-[8px] font-black uppercase text-gray-500 px-2">Severity:</span>
                  <select
                    value={levelFilter}
                    onChange={(e) => setLevelFilter(e.target.value as any)}
                    className="h-7.5 px-2.5 rounded bg-transparent border-0 text-[9px] font-black uppercase text-gray-300 focus:outline-none transition-all cursor-pointer"
                  >
                    <option value="all" className="bg-black text-white">ALL</option>
                    <option value="info" className="bg-black text-white">INFO</option>
                    <option value="warning" className="bg-black text-white">WARNING</option>
                    <option value="error" className="bg-black text-white">ERROR</option>
                    <option value="critical" className="bg-black text-white">CRITICAL</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Terminal Main Stream window */}
            <div className="rounded-xl border border-white/[0.03] bg-black/60 p-4 min-h-[300px] max-h-[450px] overflow-y-auto font-mono text-[10.5px] leading-relaxed flex flex-col justify-start gap-3 select-text selection:bg-neon-purple/20 selection:text-white relative">
              {loading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="w-5 h-5 text-neon-purple animate-spin" />
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Hooking telemetry sockets...</span>
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center gap-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">No logs found matching filter guidelines</span>
                  <span className="text-[8px] text-gray-600">Terminal is listening for active socket triggers...</span>
                </div>
              ) : (
                filteredLogs.map((log) => {
                  const dateObj = new Date(log.timestamp);
                  const logTimeStr = dateObj.toLocaleTimeString([], { hour12: false }) + "." + String(dateObj.getMilliseconds()).padStart(3, "0");

                  return (
                    <div
                      key={log.id}
                      onClick={() => setSelectedLog(selectedLog?.id === log.id ? null : log)}
                      className={cn(
                        "p-3 rounded-lg border transition-all cursor-pointer relative group",
                        log.level === "info" 
                          ? "bg-white/[0.01] border-white/[0.02] hover:bg-white/[0.02]" 
                          : log.level === "warning"
                          ? "bg-amber-500/[0.02] border-amber-500/10 hover:bg-amber-500/[0.04]"
                          : "bg-rose-500/[0.02] border-rose-500/10 hover:bg-rose-500/[0.04]"
                      )}
                    >
                      {/* Log Line header summary */}
                      <div className="flex flex-wrap items-center justify-between gap-3 text-[9px] font-bold border-b border-white/[0.02] pb-1.5 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 font-bold">{logTimeStr}</span>
                          <span className={cn(
                            "px-1.5 py-0.2 rounded font-black text-[8px] uppercase",
                            log.level === "info"
                              ? "bg-cyan-500/5 text-neon-cyan border border-cyan-500/10"
                              : log.level === "warning"
                              ? "bg-amber-500/5 text-amber-400 border border-amber-500/10"
                              : "bg-rose-500/5 text-rose-400 border border-rose-500/10"
                          )}>
                            {log.level}
                          </span>
                          <span className="text-gray-400 font-extrabold uppercase tracking-wider">
                            {log.category}
                          </span>
                        </div>

                        {/* Interactive toggle chevron */}
                        <div className="flex items-center gap-1.5 text-gray-500 group-hover:text-white transition-colors">
                          <span className="text-[7.5px] uppercase font-light tracking-widest opacity-0 group-hover:opacity-100 transition-all">Inspect JSON</span>
                          {selectedLog?.id === log.id ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      {/* Log Message body */}
                      <p className={cn(
                        "font-medium break-all font-mono",
                        log.level === "error" || log.level === "critical"
                          ? "text-rose-400"
                          : log.level === "warning"
                          ? "text-amber-300"
                          : "text-gray-200"
                      )}>
                        {log.message}
                      </p>

                      {/* Expanded logs metadata JSON block */}
                      {selectedLog?.id === log.id && (
                        <div className="mt-3 p-3.5 rounded-lg bg-black/80 border border-white/[0.04] overflow-x-auto text-[9.5px] text-left leading-relaxed text-gray-400 space-y-2 select-text font-mono animate-slide-down">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[8.5px] text-gray-500 border-b border-white/[0.04] pb-2 mb-2 font-bold uppercase">
                            <span>Path: <span className="text-white font-normal">{log.path || "N/A"}</span></span>
                            <span>Session Owner ID: <span className="text-white font-normal">{log.userId || "Anonymous"}</span></span>
                            <span className="md:col-span-2 break-all">Agent: <span className="text-white font-normal font-mono">{log.userAgent || "N/A"}</span></span>
                          </div>
                          <pre className="text-emerald-400/90 leading-relaxed font-mono whitespace-pre-wrap break-all">
                            {JSON.stringify(log.details || "No details payload attached.", null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Terminal Footer Info bar */}
            <div className="flex items-center justify-between text-[9px] text-gray-500 font-bold uppercase tracking-wider border-t border-white/[0.04] pt-4 font-mono">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                observability streams active & healthy
              </span>
              <span>
                displaying {filteredLogs.length} of {logs.length} indexed records
              </span>
            </div>

          </GlassCard>
        </AnimatedContainer>

      </div>
    </ProtectedRoute>
  );
}
