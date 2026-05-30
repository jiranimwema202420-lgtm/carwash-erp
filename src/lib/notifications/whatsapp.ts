import { addDocToCol } from "@/lib/firebase/firestore";
import { logger } from "@/lib/observability/logger";

/**
 * Sanitizes phone numbers to standard international WhatsApp format without '+' or leading zero
 * e.g., '0712345678' -> '254712345678'
 * e.g., '+254712345678' -> '254712345678'
 */
export function sanitizePhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, ""); // remove all non-digits
  
  if (phone.startsWith("+")) {
    return cleaned;
  }
  
  if (cleaned.startsWith("07") && cleaned.length === 10) {
    return "2547" + cleaned.substring(2);
  }
  
  if (cleaned.startsWith("01") && cleaned.length === 10) {
    return "2541" + cleaned.substring(2);
  }
  
  if (cleaned.startsWith("7") && cleaned.length === 9) {
    return "254" + cleaned;
  }
  
  if (cleaned.startsWith("1") && cleaned.length === 9) {
    return "254" + cleaned;
  }
  
  return cleaned;
}

export interface WhatsAppLog {
  id?: string;
  to: string;
  templateName: string;
  components: Record<string, unknown>;
  status: "sent" | "delivered" | "failed";
  mode: "live" | "sandbox";
  timestamp: string;
  response?: Record<string, unknown> | string | null;
}

/**
 * Dispatches a WhatsApp Notification Message
 */
export async function sendWhatsAppMessage(
  toPhone: string,
  templateName: string,
  components: Record<string, unknown> = {}
): Promise<WhatsAppLog> {
  const sanitizedPhone = sanitizePhoneNumber(toPhone);
  
  const hasMetaCreds = !!(process.env.WHATSAPP_API_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
  const hasTwilioCreds = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_SENDER_NUMBER);
  
  const mode = (hasMetaCreds || hasTwilioCreds) ? "live" : "sandbox";
  let status: "sent" | "delivered" | "failed" = "sent";
  let responseData: Record<string, unknown> | string | null = null;

  if (mode === "live") {
    try {
      if (hasMetaCreds) {
        const response = await fetch(
          `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              messaging_product: "whatsapp",
              to: sanitizedPhone,
              type: "template",
              template: {
                name: templateName,
                language: { code: "en" },
                components: components.components || [],
              },
            }),
          }
        );
        responseData = await response.json();
        if (!response.ok) {
          status = "failed";
        } else {
          status = "delivered";
        }
      } else if (hasTwilioCreds) {
        const basicAuth = Buffer.from(
          `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
        ).toString("base64");
        
        const response = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
          {
            method: "POST",
            headers: {
              Authorization: `Basic ${basicAuth}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              To: `whatsapp:+${sanitizedPhone}`,
              From: `whatsapp:${process.env.TWILIO_SENDER_NUMBER}`,
              Body: `Template: ${templateName}. Params: ${JSON.stringify(components)}`,
            }),
          }
        );
        responseData = await response.json();
        if (!response.ok) {
          status = "failed";
        } else {
          status = "delivered";
        }
      }
    } catch (err: unknown) {
      status = "failed";
      responseData = { error: err instanceof Error ? err.message : String(err) };
    }
  } else {
    // Highly realistic simulator response
    await new Promise((resolve) => setTimeout(resolve, 300));
    responseData = {
      message: "Simulated sandbox dispatch successful.",
      recipient: sanitizedPhone,
      template: templateName,
      components,
      mockMessageId: `wamid.HBgL${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    };
  }

  const logEntry: WhatsAppLog = {
    to: sanitizedPhone,
    templateName,
    components,
    status,
    mode,
    timestamp: new Date().toISOString(),
    response: responseData,
  };

  try {
    await addDocToCol("whatsapp_logs", logEntry);
    await logger.info(
      "system",
      `[WhatsApp ${mode.toUpperCase()}] Dispatch ${status} to ${sanitizedPhone} (Template: ${templateName})`,
      logEntry
    );
  } catch (err) {
    console.error("Failed to persist WhatsApp telemetry:", err);
  }

  return logEntry;
}
