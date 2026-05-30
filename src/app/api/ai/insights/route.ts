import { NextRequest, NextResponse } from "next/server";
import { getAllDocsFromCol, queryTenantDocs } from "@/lib/firebase/firestore";
import { getRevenueForecast, getParkingDemandForecast, getStaffOptimization } from "@/lib/ai/predictions";
import { Payment, Booking, User } from "@/types/models";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");

    // Fetch tenant-partitioned logs or standard global pools
    let payments: Payment[] = [];
    let bookings: Booking[] = [];
    let users: User[] = [];

    try {
      if (tenantId) {
        payments = await queryTenantDocs<Payment>("payments", tenantId);
        bookings = await queryTenantDocs<Booking>("bookings", tenantId);
        users = await getAllDocsFromCol<User>("users");
        users = users.filter((u) => u.tenantId === tenantId);
      } else {
        payments = await getAllDocsFromCol<Payment>("payments");
        bookings = await getAllDocsFromCol<Booking>("bookings");
        users = await getAllDocsFromCol<User>("users");
      }
    } catch (dbError) {
      console.warn("[Insights DB Warning]: Database connection unconfigured. Falling back to sandbox datasets.", dbError);
    }

    // Process intelligence calculations
    const revenue = getRevenueForecast(payments);
    const demand = getParkingDemandForecast(bookings);
    const staff = getStaffOptimization(users, bookings);

    return NextResponse.json({
      revenue,
      demand,
      staff,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("[Insights API Error]:", error);
    return NextResponse.json({
      error: "Failed to generate analytical insights.",
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
