"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface LoadingSkeletonProps {
  className?: string;
  circle?: boolean;
  count?: number;
}

export function LoadingSkeleton({
  className,
  circle = false,
  count = 1
}: LoadingSkeletonProps) {
  const skeletonElements = Array.from({ length: count });

  return (
    <>
      {skeletonElements.map((_, index) => (
        <div
          key={index}
          className={cn(
            "relative overflow-hidden bg-white/[0.03] border border-white/[0.04] animate-pulse-slow",
            circle ? "rounded-full" : "rounded-xl",
            className
          )}
          style={{
            animationDuration: "2s"
          }}
        >
          {/* Shimmer Light Reflection Effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/[0.03] to-transparent" />
        </div>
      ))}
    </>
  );
}

export default LoadingSkeleton;
