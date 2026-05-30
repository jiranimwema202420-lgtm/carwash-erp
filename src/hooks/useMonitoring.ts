/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
/**
 * AutoGlow Services - Observability React Hooks
 * Simplifies tracking of React component mount speeds, client action latencies, and error interceptors.
 */

import { useEffect, useRef, useCallback } from "react";
import { startPerformanceTrace, trackAnalyticsEvent } from "@/lib/observability/firebaseTracker";
import { captureException } from "@/lib/observability/sentryTracker";
import { logger } from "@/lib/observability/logger";

/**
 * Hook to measure rendering speeds of specific components and report Core Web Vitals to telemetry
 */
export function useRenderTracking(componentName: string) {
  const mountTime = useRef<number>(0);

  useEffect(() => {
    mountTime.current = performance.now();
    const trace = startPerformanceTrace(`render_${componentName.toLowerCase()}`);

    return () => {
      const renderDuration = performance.now() - mountTime.current;
      trace.stop();

      // Log render statistics dynamically to analytics if significant
      if (renderDuration > 100) {
        trackAnalyticsEvent("slow_render_detected", {
          component: componentName,
          duration_ms: Math.round(renderDuration)
        });
      }
    };
  }, [componentName]);
}

/**
 * Hook providing type-safe callback tracking for operations, API requests, and user events
 */
export function useActionTracking() {
  
  /**
   * Runs an operation, measures its execution latency, logs to audit trail, and automatically captures errors.
   */
  const trackAction = useCallback(async <T>(
    actionName: string,
    category: "booking" | "payment" | "security" | "system" | "api",
    actionFn: () => Promise<T>,
    context?: Record<string, any>,
    userId?: string | null
  ): Promise<T> => {
    const startTime = performance.now();
    const trace = startPerformanceTrace(`action_${actionName.toLowerCase()}`);
    
    try {
      logger.info(category, `Initiating action: ${actionName}`, context, userId);
      const result = await actionFn();
      
      const durationMs = Math.round(performance.now() - startTime);
      trace.stop();

      logger.info(category, `Action success: ${actionName} (${durationMs}ms)`, {
        durationMs,
        ...context
      }, userId);

      trackAnalyticsEvent(`${actionName.toLowerCase()}_success`, {
        duration_ms: durationMs,
        ...context
      });

      return result;
    } catch (error) {
      const durationMs = Math.round(performance.now() - startTime);
      trace.stop();

      // Capture and classify security errors (like permission denied)
      const errorMsg = error instanceof Error ? error.message : String(error);
      const isPermissionDenied = errorMsg.toLowerCase().includes("permission-denied") || errorMsg.toLowerCase().includes("permission");
      
      const actualCategory = isPermissionDenied ? "security" : category;
      const severity = isPermissionDenied ? "warning" : "error";

      logger.writeLog(
        severity,
        actualCategory,
        `Action failed: ${actionName} (${durationMs}ms) - Error: ${errorMsg}`,
        { durationMs, error: errorMsg, ...context },
        userId
      );

      captureException(error, {
        action: actionName,
        durationMs,
        ...context
      });

      trackAnalyticsEvent(`${actionName.toLowerCase()}_failure`, {
        duration_ms: durationMs,
        error: errorMsg,
        ...context
      });

      throw error;
    }
  }, []);

  return { trackAction };
}
export default useActionTracking;
