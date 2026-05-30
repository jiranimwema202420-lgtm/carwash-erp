"use client";

import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { useAuth } from "@/hooks/useAuth";
import { useAIInsights } from "@/hooks/useAI";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { 
  Sparkles, 
  TrendingUp, 
  Users, 
  Calendar, 
  Clock, 
  ArrowRight,
  TrendingDown,
  UserCheck,
  RefreshCw,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function AIInsightsPage() {
  const { profile } = useAuth();
  const tenantId = profile?.tenantId;
  const { revenue, demand, staff, loading, refreshInsights } = useAIInsights(tenantId);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Compute operational overview aggregates
  const peakOccupancy = demand.length > 0 
    ? Math.max(...demand.map(d => d.demandIndex)) 
    : 0;

  const currentRevenueSum = revenue.length > 0 
    ? revenue.filter(r => r.type === "historical").reduce((acc, curr) => acc + curr.amount, 0) 
    : 0;

  const projectedRevenueSum = revenue.length > 0 
    ? revenue.filter(r => r.type === "predicted").reduce((acc, curr) => acc + curr.amount, 0) 
    : 0;

  const averageWeeklyGrowth = currentRevenueSum > 0 
    ? Math.floor(((projectedRevenueSum - currentRevenueSum) / currentRevenueSum) * 100) 
    : 15;

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin"]}>
      <div className="p-6 md:p-8 min-h-screen text-white pb-24">
        {/* Header Block */}
        <AnimatedContainer className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-cyan-400 font-mono tracking-wider uppercase bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">
              Cognitive Forecasting Console
            </span>
            <SectionHeading title="AI Operations Insights" className="mt-2 text-white" />
            <p className="text-sm text-gray-400 max-w-xl">
              Intelligent predictive algorithms compiling rolling cash flows, staff queue optimizations, and daily parking load structures.
            </p>
          </div>

          <button
            onClick={refreshInsights}
            disabled={loading}
            className={cn(
              "flex items-center gap-2 text-xs font-semibold tracking-wide py-2.5 px-4 rounded-xl border border-white/10",
              "bg-white/[0.02] hover:bg-white/[0.06] active:scale-95 transition cursor-pointer",
              "disabled:opacity-50"
            )}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 text-cyan-400" />
            )}
            Refresh Telemetry
          </button>
        </AnimatedContainer>

        {loading ? (
          <div className="h-[450px] flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">Running predictive models...</span>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top Row Predictive Alert Banner & Micro Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Alert Center */}
              <GlassCard className="lg:col-span-2 p-5 border-l-4 border-cyan-500 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5.5 h-5.5 text-cyan-400 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">AI Suggestion Engine</h4>
                  <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                    Heavy evening commuter load predicted between **16:00 and 19:00**. Recommend allocating **Peter Valet** to assist with bay operations during peak check-ins to prevent bottlenecks.
                  </p>
                </div>
              </GlassCard>

              {/* Metrics Card 1 */}
              <GlassCard className="p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Projected Growth</span>
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-bold text-white">+{averageWeeklyGrowth}%</span>
                  <p className="text-[10px] text-gray-400 mt-1">30-day extrapolated margin increase</p>
                </div>
              </GlassCard>

              {/* Metrics Card 2 */}
              <GlassCard className="p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Peak Occupancy</span>
                  <Clock className="w-4 h-4 text-purple-400" />
                </div>
                <div className="mt-4">
                  <span className="text-2xl font-bold text-white">{peakOccupancy}%</span>
                  <p className="text-[10px] text-gray-400 mt-1">Predicted parking rush factor</p>
                </div>
              </GlassCard>
            </div>

            {/* Middle Row: Revenue Projection & Parking Demand */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* 30-Day Revenue Forecasting Chart */}
              <GlassCard className="lg:col-span-2 p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                    30-Day Cash Flow Projection
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    AI models matching historic sales to forecast incoming B2B2C revenues with 82% confidence bounds.
                  </p>
                </div>

                <div className="my-6 w-full">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={revenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorHist" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#a855f7" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis 
                          dataKey="date" 
                          stroke="rgba(255,255,255,0.3)" 
                          fontSize={9} 
                          tickLine={false}
                          tickFormatter={(str) => str.split("-")[2] || str} 
                        />
                        <YAxis 
                          stroke="rgba(255,255,255,0.3)" 
                          fontSize={9} 
                          tickLine={false} 
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "rgba(10, 10, 10, 0.9)", 
                            borderColor: "rgba(255,255,255,0.1)",
                            borderRadius: "16px",
                            fontSize: "11px"
                          }} 
                        />
                        <Legend wrapperStyle={{ fontSize: "10px", marginTop: "10px" }} />
                        <Area 
                          name="Historical Sales"
                          type="monotone" 
                          dataKey="amount" 
                          stroke="#06b6d4" 
                          strokeWidth={2}
                          fillOpacity={1} 
                          fill="url(#colorHist)" 
                          data={revenue.filter(r => r.type === "historical")}
                        />
                        <Area 
                          name="Predicted Extrapolations"
                          type="monotone" 
                          dataKey="amount" 
                          stroke="#a855f7" 
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          fillOpacity={1} 
                          fill="url(#colorPred)" 
                          data={revenue.filter(r => r.type === "predicted")}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-[260px] flex items-center justify-center text-gray-500 font-mono text-[9px]">
                      COMPUTING PROJECTION INTERVALS...
                    </div>
                  )}
                </div>
              </GlassCard>

              {/* Parking Demand Density matrix */}
              <GlassCard className="p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                    Parking Slot Load Factors
                    <Clock className="w-4 h-4 text-purple-400" />
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Hour-by-hour vehicle bay occupancy predictions for today.
                  </p>
                </div>

                <div className="my-4 space-y-3.5 max-h-[260px] overflow-y-auto pr-1">
                  {demand.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs border-b border-white/[0.03] pb-2">
                      <span className="font-mono text-gray-400">{item.hour}</span>
                      <div className="flex items-center gap-3 flex-1 px-4">
                        <div className="w-full bg-white/[0.03] border border-white/5 h-2 rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              item.demandIndex >= 75 
                                ? "bg-gradient-to-r from-red-500 to-pink-500" 
                                : item.demandIndex >= 45 
                                  ? "bg-gradient-to-r from-yellow-400 to-orange-400" 
                                  : "bg-gradient-to-r from-cyan-400 to-emerald-400"
                            )}
                            style={{ width: `${item.demandIndex}%` }}
                          />
                        </div>
                        <span className="font-semibold text-white w-8 text-right">{item.demandIndex}%</span>
                      </div>
                      <span className={cn(
                        "text-[9px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded-full border shrink-0",
                        item.label === "High" 
                          ? "text-red-400 border-red-500/20 bg-red-500/10" 
                          : item.label === "Average" 
                            ? "text-orange-400 border-orange-500/20 bg-orange-500/10" 
                            : "text-cyan-400 border-cyan-500/20 bg-cyan-500/10"
                      )}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </div>

            {/* Bottom Row: Staff Optimization Table & Booking recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Staff Queue Allocations */}
              <GlassCard className="lg:col-span-2 p-6">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2 mb-1">
                  Queue Allocation Optimizer
                  <Users className="w-4 h-4 text-cyan-400" />
                </h3>
                <p className="text-xs text-gray-400 mb-6">
                  Intelligent assignments balancing task workload complex bounds across active technicians.
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-400 uppercase tracking-wider font-mono text-[9px]">
                        <th className="pb-3">Staff Operator</th>
                        <th className="pb-3">Load Index</th>
                        <th className="pb-3">Queue Count</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">AI Recommendation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff.map((member, idx) => (
                        <tr key={idx} className="border-b border-white/[0.04] last:border-0">
                          <td className="py-4 font-bold text-white flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center text-[10px] text-gray-300">
                              {member.technicianName.charAt(0)}
                            </div>
                            {member.technicianName}
                          </td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-white/[0.03] border border-white/5 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={cn(
                                    "h-full rounded-full",
                                    member.status === "overloaded" ? "bg-red-400" : member.status === "balanced" ? "bg-cyan-400" : "bg-emerald-400"
                                  )}
                                  style={{ width: `${member.workloadIndex}%` }}
                                />
                              </div>
                              <span className="font-mono text-gray-400">{member.workloadIndex}%</span>
                            </div>
                          </td>
                          <td className="py-4 font-mono font-semibold text-white">{member.assignedBookingsCount} tasks</td>
                          <td className="py-4">
                            <span className={cn(
                              "text-[8px] font-bold uppercase tracking-widest font-mono px-2 py-0.5 rounded-full border",
                              member.status === "overloaded" 
                                ? "text-red-400 border-red-500/20 bg-red-500/10" 
                                : member.status === "balanced" 
                                  ? "text-cyan-400 border-cyan-500/20 bg-cyan-500/10" 
                                  : "text-emerald-400 border-emerald-500/20 bg-emerald-500/10"
                            )}>
                              {member.status}
                            </span>
                          </td>
                          <td className="py-4 text-gray-400 max-w-[200px] leading-relaxed italic text-[11px]">
                            {member.recommendation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>

              {/* Marketing Campaigns Recommender */}
              <GlassCard className="p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                    Predictive Campaigns
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    AI generated targeted recommendations to boost local client bookings.
                  </p>
                </div>

                <div className="my-6 space-y-4">
                  <div className="p-3.5 rounded-2xl bg-white/[0.01] border border-white/[0.04] space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-cyan-400 font-mono uppercase">
                      <span>Kamulu Dusty Alert</span>
                      <span>95% confidence</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Deploy target SMS offer: **Signature Wash (Ksh 1,500)** to luxury sedans. repels anti-static dust.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/[0.01] border border-white/[0.04] space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-purple-400 font-mono uppercase">
                      <span>Detailing Campaign</span>
                      <span>88% confidence</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      Send push reminder: **Platinum Detail (Ksh 7,500)** to contacts who haven&apos;t detailed in 30+ days.
                    </p>
                  </div>
                </div>

                <button className="w-full py-3 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 text-black text-xs font-bold shadow-glass-glow flex items-center justify-center gap-2 transition hover:scale-102 cursor-pointer">
                  Launch Target Campaign
                  <ArrowRight className="w-4 h-4" />
                </button>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
