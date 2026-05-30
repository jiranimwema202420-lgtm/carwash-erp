"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { GlassCard } from "./GlassCard";
import { GradientButton } from "./GradientButton";
import { AlertTriangle, RefreshCcw } from "lucide-react";
import { captureException } from "@/lib/observability/sentryTracker";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary] Uncaught exception:", error, errorInfo);
    captureException(error, {
      componentStack: errorInfo.componentStack,
      boundaryType: "global_react_error_boundary"
    });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[400px] w-full flex items-center justify-center p-6 text-left" role="alert" aria-live="assertive">
          <GlassCard glowColor="purple" interactive={false} className="max-w-md w-full border border-white/[0.04] p-6 space-y-6 bg-white/[0.01] backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-sm font-bold text-white tracking-wide">Boundary Exception Intercepted</h3>
                <span className="text-[9px] text-gray-500 font-semibold tracking-wider uppercase mt-0.5">
                  An unexpected client-side crash occurred
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-black/40 border border-white/[0.03] text-[9.5px] font-mono text-gray-400 break-all leading-relaxed whitespace-pre-wrap max-h-32 overflow-y-auto">
              {this.state.error?.message || "Unknown instruction execution failure."}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <GradientButton
                variant="glass"
                className="w-full text-xs font-bold h-10 cursor-pointer"
                onClick={this.handleReset}
              >
                <RefreshCcw className="w-3.5 h-3.5 mr-1.5 text-neon-purple" />
                Reset & Reload Workspace
              </GradientButton>
            </div>
          </GlassCard>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
