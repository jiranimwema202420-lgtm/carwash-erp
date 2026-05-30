import { logger } from "@/lib/observability/logger";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Dynamic, sophisticated offline rule-based knowledge base to simulate human-like AI responses
const MOCK_KNOWLEDGE_BASE = [
  {
    keywords: ["price", "cost", "pricing", "how much", "rate", "fees"],
    answer: `Our service pricing packages are designed to offer maximum value:
- **Signature Glow Wash (Ksh 1,500)**: Multi-stage hand wash, clean wheels, tire dressing, interior vacuum, clean windows & spray wax. Takes ~45 mins.
- **AutoGlow Platinum Detail (Ksh 7,500)**: Full interior deep restoration + paint decontamination, machine polish, and premium wax coating. Takes ~4 hours.
- **Daily Parking Express Pass (Ksh 300)**: Secure premium slot for one vehicle with unlimited exit/entry within a 24-hour cycle.

*Tip: You can book these instantly on the [Service Menu](/dashboard/services) page.*`
  },
  {
    keywords: ["parking", "slot", "bay", "garage", "valet", "space", "occupancy"],
    answer: `AutoGlow Valet & Secure Parking operates premium, highly secure spots:
- We track bay occupancy in real-time. Active occupancy is fully visible on the [Occupancy Monitor](/dashboard/admin).
- All slots are tracked under security supervision. 
- You can reserve slots during your booking schedule. Standard rates are **Ksh 300 per day** for standard bays.`
  },
  {
    keywords: ["book", "appointment", "schedule", "reserve", "order", "date", "time"],
    answer: `To schedule an appointment:
1. Head over to the **[Service Menu](/dashboard/services)**.
2. Select your desired service category (Car Wash or Secure Parking).
3. Select your preferred date/time slot and complete your booking.
4. If you are a customer, you can view all active tickets in your **[Customer Portal](/dashboard/customer)**.

*If you are an administrator, you can manage the queue in real-time inside the **[Services Queue](/dashboard/bookings)** dashboard.*`
  },
  {
    keywords: ["mpesa", "pay", "payment", "lipa", "stk", "checkout", "transaction", "reconcile"],
    answer: `AutoGlow Services is integrated with production-grade M-Pesa payments:
- For instant checkouts, we send an M-Pesa STK push notification directly to your phone.
- Payments are secured and verified with HMAC-SHA256 signatures.
- You can reconcile or audit transaction logs in the **[Payment Audit](/dashboard/admin/payments)** console.
- In case of network drops, our automatic reconciliation daemon resolves pending transactions instantly.`
  },
  {
    keywords: ["hello", "hi", "hey", "greetings", "anyone there", "sup", "yo"],
    answer: `Hello! Welcome to AutoGlow Services Intelligent Assistant. 🌟

I am here to help you optimize your business operations, recommend service packages, track parking capacity, or help with booking appointments.

How can I assist you today?`
  },
  {
    keywords: ["support", "help", "contact", "phone", "email", "address", "location"],
    answer: `AutoGlow Services is situated **near Brookshine School, Kamulu, Nairobi**.
- **Admin Email**: admin@sigglow.co.ke
- **Support Hotlines**: +254 711 223 344 or +254 755 667 788
- **Hours of Operation**: 7:00 AM to 8:00 PM Daily

*You can submit an inquiry or view FAQs on our **[Pricing & Help](/pricing)** center.*`
  },
  {
    keywords: ["forecast", "revenue", "demand", "predict", "insights", "analytics", "trends"],
    answer: `AutoGlow AI-powered analytics engine provides:
- **30-Day Revenue Forecasting**: Tracks moving averages to project future sales margins.
- **Hourly Occupancy Predictions**: Alerts staff to peak commuter rush windows.
- **Staff Assignment Optimization**: Pairs bookings with skilled technicians dynamically.

*To audit these metrics, please view the premium **[AI Insights Cockpit](/dashboard/admin/insights)** (Administrators only).*`
  }
];

/**
 * Direct REST implementation to query Google's Gemini LLM with zero packages,
 * incorporating graceful deterministic rule fallbacks when offline or keys are absent.
 */
export async function askGemini(prompt: string, systemInstruction?: string): Promise<string> {
  const normalizedPrompt = prompt.toLowerCase();
  
  if (!GEMINI_API_KEY) {
    logger.info("system", "Gemini API key is undefined. Executing offline deterministic rule-matcher.");
    return executeLocalReasoning(normalizedPrompt);
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const requestBody = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }]
        }
      ],
      systemInstruction: systemInstruction 
        ? { parts: [{ text: systemInstruction }] } 
        : { parts: [{ text: "You are AutoGlow Intelligence, a helpful, glassmorphic operations assistant for AutoGlow Services (a multi-tenant car wash, parking, and detailing enterprise). Answer politely and structure with concise markdown list layouts." }] }
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API responded with status ${response.status}: ${errorText}`);
    }

    const json = await response.json();
    const generatedText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!generatedText) {
      throw new Error("Invalid response format received from Gemini API.");
    }

    return generatedText;
  } catch (error) {
    logger.error("system", "Failed to resolve Gemini request. Cascading to offline rule-matcher.", { error: String(error) });
    return executeLocalReasoning(normalizedPrompt);
  }
}

/**
 * Analyzes prompts using regular expressions/keyword matches to produce
 * rich markdown answers without requiring internet connectivity.
 */
function executeLocalReasoning(prompt: string): string {
  // Check against our knowledge base keywords
  for (const item of MOCK_KNOWLEDGE_BASE) {
    if (item.keywords.some((keyword) => prompt.includes(keyword))) {
      return item.answer;
    }
  }

  // Generic sophisticated default fallbacks
  return `I have processed your query using AutoGlow Services offline intelligence framework. 

I understand you are asking about things related to our premium car wash, parking operations, or billing systems. To help you better:
- To schedule a wash or valet detail, please visit the **[Service Menu](/dashboard/services)**.
- To view financial forecasting charts, check out the **[AI Insights Cockpit](/dashboard/admin/insights)**.
- For business details, we are located **near Brookshine School, Kamulu, Nairobi**._`;
}
