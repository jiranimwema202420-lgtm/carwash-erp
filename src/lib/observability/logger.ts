/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
/**
 * AutoGlow Services - Observability Logger Engine
 * Centralized, self-healing logging service supporting console & Firestore database transports.
 */



export type LogLevel = "info" | "warning" | "error" | "critical";

export type LogCategory = 
  | "error"      // Client-side unhandled errors, boundaries
  | "api"        // STK push query, Safaricom integrations
  | "payment"    // M-Pesa STK prompts, validations, callback codes
  | "booking"    // Booking schedules, operations, technician updates
  | "security"   // Auth failures, Firestore permission violations, rate limiting
  | "system";    // Firebase Functions, core gate engines

export interface LogEntry {
  id?: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  details?: Record<string, any> | string;
  userId?: string | null;
  path?: string;
  userAgent?: string;
  timestamp: string;
}

// Development Console styling maps
const STYLE_MAP: Record<LogLevel, string> = {
  info: "color: #00f0ff; font-weight: bold;",      // Cyan
  warning: "color: #fbbf24; font-weight: bold;",   // Amber
  error: "color: #f43f5e; font-weight: bold;",     // Rose
  critical: "color: #f43f5e; background: #311; font-weight: 900; text-transform: uppercase;" // Critical Glow
};

/**
 * Enterprise Observability Logger Class
 */
class LoggerService {
  private getClientContext() {
    if (typeof window === "undefined") {
      return { path: "server", userAgent: "NodeJS Serverless" };
    }
    return {
      path: window.location.pathname,
      userAgent: window.navigator.userAgent
    };
  }

  /**
   * Dispatches a structured log entry to our active transports
   */
  public async writeLog(
    level: LogLevel,
    category: LogCategory,
    message: string,
    details?: any,
    userId?: string | null
  ): Promise<LogEntry | null> {
    try {
      const { path, userAgent } = this.getClientContext();
      
      const logEntry: LogEntry = {
        level,
        category,
        message,
        details: details !== undefined && details !== null ? (typeof details === "object" ? JSON.parse(JSON.stringify(details)) : String(details)) : null,
        userId: userId || null,
        path,
        userAgent,
        timestamp: new Date().toISOString()
      };

      // 1. Transport 1: High Fidelity Developer Styled Console (Only in dev/browser)
      if (process.env.NODE_ENV !== "production") {
        const categoryLabel = `[${category.toUpperCase()}]`;
        const emoji = level === "info" ? "ℹ️" : level === "warning" ? "⚠️" : level === "error" ? "❌" : "🚨";
        console.log(
          `%c${emoji} ${categoryLabel} ${message}`,
          STYLE_MAP[level],
          details || ""
        );
      }

      // 2. Transport 2: Persistent Cloud Shard Database Storage
      const { addDocToCol } = await import("@/lib/firebase/firestore");
      const completeLog = await addDocToCol<LogEntry>("logs", logEntry);
      
      return completeLog;
    } catch (err) {
      // Self-healing fallback: Prevent telemetry failures from blocking client execution
      console.error("[LoggerService] Failed to compile observability logs:", err);
      return null;
    }
  }

  // Helper bindings for semantic convenience
  
  public info(category: LogCategory, message: string, details?: any, userId?: string | null) {
    return this.writeLog("info", category, message, details, userId);
  }

  public warn(category: LogCategory, message: string, details?: any, userId?: string | null) {
    return this.writeLog("warning", category, message, details, userId);
  }

  public error(category: LogCategory, message: string, details?: any, userId?: string | null) {
    return this.writeLog("error", category, message, details, userId);
  }

  public critical(category: LogCategory, message: string, details?: any, userId?: string | null) {
    return this.writeLog("critical", category, message, details, userId);
  }

  // Action-specific trackers
  
  public logPayment(status: "initiated" | "success" | "failed", bookingId: string, amount: number, details?: any, userId?: string | null) {
    const level = status === "success" ? "info" : status === "initiated" ? "info" : "error";
    return this.writeLog(
      level,
      "payment",
      `Payment Transaction ${status.toUpperCase()} for Booking ${bookingId.slice(-6).toUpperCase()} (KES ${amount})`,
      details,
      userId
    );
  }

  public logBooking(action: "created" | "updated" | "checked_in" | "cancelled" | "completed", bookingId: string, details?: any, userId?: string | null) {
    const level = action === "cancelled" ? "warning" : "info";
    return this.writeLog(
      level,
      "booking",
      `Booking ${action.toUpperCase()}: Reference ${bookingId.slice(-6).toUpperCase()}`,
      details,
      userId
    );
  }

  public logSecurity(reason: string, details?: any, userId?: string | null) {
    return this.writeLog("warning", "security", `Security Enforcement: ${reason}`, details, userId);
  }

  public logApi(method: string, url: string, statusCode: number, latencyMs: number, details?: any, userId?: string | null) {
    const level = statusCode >= 400 ? "error" : "info";
    return this.writeLog(
      level,
      "api",
      `API Client Dispatch: ${method} ${url} - Status ${statusCode} (${latencyMs}ms)`,
      details,
      userId
    );
  }
}

export const logger = new LoggerService();
export default logger;
