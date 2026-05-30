"use client";

import React, { useState } from "react";
import { GlassCard } from "../shared/GlassCard";
import { cn } from "@/lib/utils";
import { TrendingUp, BarChart3, LineChart } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Loader2 } from "lucide-react";

// Mock Analytical Data Timelines (Fallback)
const REVENUE_DATA = [
  { day: "Mon", detailing: 2400, parking: 1200 },
  { day: "Tue", detailing: 3500, parking: 1500 },
  { day: "Wed", detailing: 3000, parking: 900 },
  { day: "Thu", detailing: 5800, parking: 2200 },
  { day: "Fri", detailing: 4800, parking: 1800 },
  { day: "Sat", detailing: 7200, parking: 3100 },
  { day: "Sun", detailing: 6500, parking: 2800 },
];

const CATEGORY_DATA = [
  { name: "Signature Wash", count: 48, revenue: 2352 },
  { name: "Interior Deep", count: 24, revenue: 3576 },
  { name: "Platinum Detail", count: 18, revenue: 4482 },
  { name: "Ceramic Coating", count: 8, revenue: 4792 },
  { name: "Parking Bay A2", count: 65, revenue: 1950 },
];

// Reusable Custom Glassmorphic Tooltip
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-3.5 rounded-xl border border-white/10 bg-black/85 backdrop-blur-md shadow-glass-glow font-mono text-[9px] leading-relaxed text-left">
        <p className="text-white font-bold mb-1.5">{label}</p>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {payload.map((pld: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-gray-400">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pld.color || pld.fill }} />
              {pld.name}:
            </span>
            <span className="font-extrabold text-white">
              {pld.name?.includes("Count") ? pld.value : `KES ${Number(pld.value).toLocaleString()}`}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface RevenueChartProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  trendData?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  categoryData?: any[];
  loading?: boolean;
}

export function RevenueChart({ trendData = REVENUE_DATA, categoryData = CATEGORY_DATA, loading = false }: RevenueChartProps) {
  const [chartType, setChartType] = useState<"area" | "bar">("area");

  return (
    <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-6 text-left h-full">
      {/* Header and Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4.5 h-4.5 text-neon-cyan shrink-0" />
          <div className="flex flex-col">
            <h3 className="text-sm font-bold text-white tracking-wide">Revenue & Demand Analytics</h3>
            <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
              Live Safe transactional metrics overview
            </span>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="p-0.5 rounded-lg bg-black/40 border border-white/[0.04] flex items-center gap-1 self-start">
          <button
            onClick={() => setChartType("area")}
            className={cn(
              "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all flex items-center gap-1 cursor-pointer",
              chartType === "area"
                ? "bg-white/[0.04] text-white border border-white/[0.06]"
                : "text-gray-500 hover:text-gray-300"
            )}
          >
            <LineChart className="w-3 h-3" />
            Trends
          </button>
          <button
            onClick={() => setChartType("bar")}
            className={cn(
              "px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-md transition-all flex items-center gap-1 cursor-pointer",
              chartType === "bar"
                ? "bg-white/[0.04] text-white border border-white/[0.06]"
                : "text-gray-500 hover:text-gray-300"
            )}
          >
            <BarChart3 className="w-3 h-3" />
            Services
          </button>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="w-full h-64 select-none pr-1 relative">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-[2px] rounded-xl z-20 gap-2 border border-white/[0.04] transition-all">
            <Loader2 className="w-6 h-6 text-neon-cyan animate-spin" />
            <span className="text-[9px] uppercase tracking-widest text-neon-cyan font-bold font-mono animate-pulse">
              Compiling real-time aggregates...
            </span>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "area" ? (
            <AreaChart data={trendData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="detailingGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="parkingGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#d946ef" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#d946ef" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
              <XAxis
                dataKey="day"
                stroke="rgba(255,255,255,0.2)"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke="rgba(255,255,255,0.2)"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                dx={-8}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,255,255,0.08)", strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="detailing"
                name="Detailing & Washes"
                stroke="#00f0ff"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#detailingGlow)"
              />
              <Area
                type="monotone"
                dataKey="parking"
                name="Parking Slots Reserve"
                stroke="#d946ef"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#parkingGlow)"
              />
            </AreaChart>
          ) : (
            <BarChart data={categoryData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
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
                fontSize={9}
                tickLine={false}
                axisLine={false}
                dx={-8}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.01)" }} />
              <Bar dataKey="revenue" name="Total Earnings" fill="#00f0ff" radius={[4, 4, 0, 0]} maxBarSize={30} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Legend markers */}
      {chartType === "area" && (
        <div className="flex items-center gap-4 text-[8px] font-bold uppercase tracking-wider text-gray-500 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-neon-cyan border border-neon-cyan/20 shrink-0" />
            Detailing KES
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-neon-purple border border-neon-purple/20 shrink-0" />
            Parking KES
          </div>
        </div>
      )}
    </GlassCard>
  );
}

export default RevenueChart;
