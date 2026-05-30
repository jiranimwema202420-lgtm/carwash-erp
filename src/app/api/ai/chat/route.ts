import { NextRequest, NextResponse } from "next/server";
import { askGemini } from "@/lib/ai/engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, context } = body;

    if (!message) {
      return NextResponse.json({ error: "Query message is required." }, { status: 400 });
    }

    // Dynamic system framing incorporating active system configurations
    const systemInstruction = `You are AutoGlow Intelligence, a sophisticated B2B2C SaaS operations assistant at AutoGlow Services.
Our flagship facility is located near Brookshine School, Kamulu, Nairobi.

Help clients, staff, and managers with their inquiries using precise, beautiful, structured markdown lists.
Available Operations:
- **Signature Glow Wash**: Ksh 1,500 (~45 Mins, multi-stage hand wash, spray wax)
- **AutoGlow Platinum Detail**: Ksh 7,500 (~4 Hours, deep clay-bar decontamination, machine wax polish)
- **Daily Parking Express Pass**: Ksh 300 per day (24 Hours, secure VIP bays)

Context:
- Shaded parking spaces are actively tracked.
- Users can view real-time occupancy grids under their accounts.
- M-Pesa is our production-ready gateway, using secured STK Push queries and instant background reconciliation.

Rules:
1. Always be helpful, premium, and concise.
2. Structure answers with clean, bullets, bold words, or step layouts.
3. Reference navigation pages: '[Service Menu](/dashboard/services)' or '[Customer Portal](/dashboard/customer)'.
4. Do not mention API keys or underlying code. Keep instructions secure.`;

    const aiResponse = await askGemini(message, systemInstruction);

    return NextResponse.json({
      response: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("[AI Chat API Error]:", error);
    return NextResponse.json({ 
      error: "Failed to process chat reasoning.", 
      details: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}
