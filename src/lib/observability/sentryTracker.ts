/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
/**
 * AutoGlow Services - Sentry Observability Integration
 * Dynamic error tracking gateway designed to prevent application halts if Sentry credentials are empty.
 */

import { logger } from "./logger";

let sentryInitialized = false;

// Attempt to load and configure Sentry dynamically on the client side
if (typeof window !== "undefined") {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (dsn) {
    try {
      // Use eval('require') to bypass static bundler checks for optional telemetry dependencies
      const requireFunc = eval("require");
      const Sentry = requireFunc("@sentry/nextjs");
      if (Sentry && typeof Sentry.init === "function") {
        Sentry.init({
          dsn,
          tracesSampleRate: 0.1,
          replaysSessionSampleRate: 0.1,
          replaysOnErrorSampleRate: 1.0,
          environment: process.env.NODE_ENV
        });
        sentryInitialized = true;
        logger.info("system", "Sentry telemetry engine initialized successfully.");
      }
    } catch (err) {
      console.warn("[Sentry Tracker] Failed to dynamically load Sentry library:", err);
    }
  }
}

/**
 * Enterprise Exception Broadcaster routing to Sentry + Console + Firestore
 */
export function captureException(error: Error | unknown, context?: Record<string, any>) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  // 1. Double log to our internal database logger
  logger.error("error", `Exception Intercepted: ${errorMessage}`, {
    stack: errorStack,
    context
  });

  // 2. Dispatch to Sentry if initialized
  if (sentryInitialized && typeof window !== "undefined") {
    try {
      const requireFunc = eval("require");
      const Sentry = requireFunc("@sentry/nextjs");
      if (Sentry && typeof Sentry.withScope === "function") {
        Sentry.withScope((scope: any) => {
          if (context) {
            scope.setExtras(context);
          }
          Sentry.captureException(error);
        });
      }
    } catch (err) {
      console.error("[Sentry Tracker] Failed to dispatch exception to Sentry endpoint:", err);
    }
  }
}

/**
 * Log custom breadcrumbs for trace diagnostics leading up to a crash
 */
export function addBreadcrumb(message: string, category = "action", level: "info" | "warning" | "error" = "info") {
  if (sentryInitialized && typeof window !== "undefined") {
    try {
      const requireFunc = eval("require");
      const Sentry = requireFunc("@sentry/nextjs");
      if (Sentry && typeof Sentry.addBreadcrumb === "function") {
        Sentry.addBreadcrumb({
          message,
          category,
          level
        });
      }
    } catch (e) {
      // fail silent
    }
  }

  // Also mirror to developer console
  if (process.env.NODE_ENV !== "production") {
    console.log(`[Breadcrumb] (${category}) [${level.toUpperCase()}]: ${message}`);
  }
}
