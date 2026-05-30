/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
/**
 * AutoGlow Services - Firebase Telemetry (Analytics & Performance) Wrapper
 * Designed for serverless Next.js App Router; protects against SSR hydration gaps and sandbox modes.
 */

import { app, isFirebaseConfigured } from "@/lib/firebase/client";
import { logger } from "./logger";
import { getAnalytics, isSupported, logEvent } from "firebase/analytics";
import { getPerformance, trace } from "firebase/performance";

let analyticsInstance: any = null;
let performanceInstance: any = null;

// Initialize Analytics & Performance dynamically on client initialization
if (typeof window !== "undefined" && isFirebaseConfigured && app) {
  try {
    isSupported().then((supported: boolean) => {
      if (supported && app) {
        analyticsInstance = getAnalytics(app);
        logger.info("system", "Firebase Analytics SDK initialized successfully.");
      }
    });

    performanceInstance = getPerformance(app);
    logger.info("system", "Firebase Performance Monitoring SDK initialized successfully.");
  } catch (error) {
    console.warn("[Firebase Telemetry] Failed to bind Firebase analytics modules:", error);
  }
}

/**
 * Tracks a custom telemetry event to Firebase Analytics
 */
export function trackAnalyticsEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window === "undefined") return;

  try {
    if (analyticsInstance) {
      logEvent(analyticsInstance, eventName, params);
      
      if (process.env.NODE_ENV !== "production") {
        console.log(`%c📊 [Analytics Event] ${eventName}`, "color: #10b981; font-weight: bold;", params || "");
      }
    } else {
      // Dev simulation logs
      if (process.env.NODE_ENV !== "production") {
        console.log(`%c📊 [Analytics Mock-Event] ${eventName}`, "color: #6b7280; font-style: italic;", params || "");
      }
    }
  } catch (err) {
    logger.warn("system", `Failed to dispatch event ${eventName} to Firebase Analytics:`, err);
  }
}

/**
 * Start a custom Performance Trace measurement block
 */
export function startPerformanceTrace(traceName: string) {
  if (typeof window === "undefined" || !performanceInstance) {
    return {
      stop: () => {
        if (process.env.NODE_ENV !== "production") {
          console.log(`⏱️ [Performance Trace Mock] Stopped: "${traceName}"`);
        }
      }
    };
  }

  try {
    const t = trace(performanceInstance, traceName);
    t.start();
    
    if (process.env.NODE_ENV !== "production") {
      console.log(`⏱️ [Performance Trace] Started: "${traceName}"`);
    }

    return {
      stop: () => {
        try {
          t.stop();
          if (process.env.NODE_ENV !== "production") {
            console.log(`⏱️ [Performance Trace] Stopped: "${traceName}"`);
          }
        } catch (e) {
          // ignore double stop errors
        }
      }
    };
  } catch (err) {
    console.warn(`[Firebase Performance] Failed to trace "${traceName}":`, err);
    return { stop: () => {} };
  }
}

// Semantic trackers for specific action events

export function trackBookingCreated(bookingId: string, value: number, category: string) {
  trackAnalyticsEvent("booking_created", {
    booking_id: bookingId,
    value: value,
    currency: "KES",
    category: category
  });
}

export function trackPaymentSuccess(bookingId: string, amount: number, transactionId: string) {
  trackAnalyticsEvent("payment_success", {
    booking_id: bookingId,
    value: amount,
    currency: "KES",
    transaction_id: transactionId
  });
}

export function trackPaymentFailed(bookingId: string, amount: number, errorMsg: string) {
  trackAnalyticsEvent("payment_failed", {
    booking_id: bookingId,
    value: amount,
    currency: "KES",
    error_message: errorMsg
  });
}

export function trackAuthFailure(email: string, errorType: string) {
  trackAnalyticsEvent("auth_failure", {
    user_email_domain: email.split("@")[1] || "unknown",
    error_type: errorType
  });
}

export function trackPermissionError(collection: string, operation: "read" | "write" | "delete") {
  trackAnalyticsEvent("firestore_permission_denied", {
    target_collection: collection,
    operation_type: operation
  });
}
