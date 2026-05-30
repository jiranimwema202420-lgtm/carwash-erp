"use client";

import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  glowColor?: "cyan" | "purple" | "none";
  className?: string;
}

export function StatsCard({
  title,
  value,
  icon,
  description,
  trend,
  glowColor = "none",
  className
}: StatsCardProps) {
  return (
    <GlassCard
      glowColor={glowColor}
      className={cn("relative overflow-hidden group", className)}
    >
      {/* Background radial accent flare */}
      <div className="absolute top-0 right-0 -z-10 w-24 h-24 bg-white/[0.01] group-hover:bg-white/[0.03] transition-colors duration-500 rounded-full blur-2xl" />

      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
          {title}
        </span>
        <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-gray-300 group-hover:text-white group-hover:border-white/[0.12] transition-all duration-300">
          {icon}
        </div>
      </div>

      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-3xl font-extrabold tracking-tight text-white font-sans">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full border",
              trend.isPositive
                ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10"
                : "bg-rose-500/5 text-rose-400 border-rose-500/10"
            )}
          >
            {trend.isPositive ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {trend.value}%
          </span>
        )}
      </div>

      {description && (
        <p className="text-xs text-gray-500 font-light mt-1">
          {description}
        </p>
      )}
    </GlassCard>
  );
}

export default StatsCard;
