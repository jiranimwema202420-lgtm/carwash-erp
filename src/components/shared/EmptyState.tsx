"use client";

import React from "react";
import { GlassCard } from "./GlassCard";
import { cn } from "@/lib/utils";
import { Layers } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title = "No records found",
  description = "Refine your filters, run another search, or add new items to populate this list.",
  icon = <Layers className="w-6 h-6 text-gray-600 stroke-[1.5]" />,
  className
}: EmptyStateProps) {
  return (
    <GlassCard interactive={false} className={cn("py-12 flex flex-col items-center justify-center text-center border border-dashed border-white/5 bg-white/[0.005] rounded-xl my-2 p-6", className)}>
      <div className="p-3.5 rounded-full bg-white/[0.02] border border-white/5 mb-3 flex items-center justify-center shadow-inner text-gray-500">
        {icon}
      </div>
      <h4 className="text-xs font-bold text-white tracking-wide uppercase font-mono">{title}</h4>
      <span className="text-[10px] text-gray-500 font-light mt-1 max-w-[280px] leading-relaxed block">
        {description}
      </span>
    </GlassCard>
  );
}

export default EmptyState;
