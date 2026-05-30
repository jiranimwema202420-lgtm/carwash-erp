import { createHmac, timingSafeEqual } from "crypto";

/**
 * Safaricom M-Pesa Daraja API Services Layer
 * Server-side helpers to sign payloads and query transaction credentials safely.
 */

/**
 * Encodes Base64 Password string using Safaricom shortcode, passkey, and YYYYMMDDHHmmss timestamp.
 */
export function generatePassword(
  shortcode: string,
  passkey: string,
  timestamp: string
): string {
  const rawString = `${shortcode}${passkey}${timestamp}`;
  return Buffer.from(rawString).toString("base64");
}

/**
 * Checks if live Safaricom M-Pesa credentials exist in current server environment variables.
 */
export function checkLiveCredentials(): boolean {
  const keys = [
    process.env.MPESA_CONSUMER_KEY,
    process.env.MPESA_CONSUMER_SECRET,
    process.env.MPESA_SHORTCODE,
    process.env.MPESA_PASSKEY,
    process.env.MPESA_CALLBACK_URL
  ];
  return keys.every((key) => !!key && key.trim().length > 0);
}

/**
 * Requests OAuth Access Token from Safaricom Daraja APIs.
 */
export async function generateMpesaToken(): Promise<string> {
  const key = process.env.MPESA_CONSUMER_KEY || "";
  const secret = process.env.MPESA_CONSUMER_SECRET || "";
  
  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
  
  // Use sandbox URL by default unless live is explicitly flagged in environment
  const isProduction = process.env.MPESA_ENVIRONMENT === "production";
  const baseUrl = isProduction 
    ? "https://api.safaricom.co.ke" 
    : "https://sandbox.safaricom.co.ke";

  const response = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    {
      method: "GET",
      headers: {
        Authorization: `Basic ${credentials}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to request Daraja OAuth token: ${response.statusText}`);
  }

  const data = await response.json();
  return data.access_token;
}

/**
 * Generates a secure HMAC-SHA256 signature for verification callback URLs.
 */
export function generateCallbackSignature(bookingId: string, amount: number, userId: string): string {
  const secret = process.env.MPESA_WEBHOOK_SECRET || "autoglow-secure-payment-verification-key";
  const message = `${bookingId}:${amount}:${userId}`;
  return createHmac("sha256", secret).update(message).digest("hex");
}

/**
 * Safely verifies a given signature against the expected signature using timingSafeEqual to avoid timing side-channel attacks.
 */
export function verifyCallbackSignature(bookingId: string, amount: number, userId: string, signature: string): boolean {
  try {
    const expected = generateCallbackSignature(bookingId, amount, userId);
    if (expected.length !== signature.length) return false;
    return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch (error) {
    return false;
  }
}
