import { logger } from "@/lib/observability/logger";

// Lightweight in-memory sliding window rate limiter for Next.js APIs
// Edge and Serverless runtime compliant

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Basic in-memory rate limiting check.
 * Defaults to 5 requests per 60 seconds (1 minute).
 */
export function rateLimit(ip: string, limit = 5, windowMs = 60 * 1000): RateLimitResult {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  // First request from this IP
  if (!record) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: Math.round((now + windowMs) / 1000)
    };
  }

  // Sliding window expired: reset the count
  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
    rateLimitMap.set(ip, record);
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: Math.round(record.resetTime / 1000)
    };
  }

  // Under rate limit: increment count
  if (record.count >= limit) {
    logger.logSecurity(`API Rate Limiting violation for IP ${ip}`, { ip, limit });
    return {
      success: false,
      limit,
      remaining: 0,
      reset: Math.round(record.resetTime / 1000)
    };
  }

  record.count += 1;
  rateLimitMap.set(ip, record);
  return {
    success: true,
    limit,
    remaining: limit - record.count,
    reset: Math.round(record.resetTime / 1000)
  };
}
