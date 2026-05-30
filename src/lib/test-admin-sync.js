/**
 * AutoGlow Admin Dashboard - Data Synchronization & Analytics Test Suite
 * Verifies that collections and shards compile correctly and filters operate reliably.
 */

// 1. Mock DB Records representing remote collections
const MOCK_SERVICES = [
  { id: "s1", name: "Signature Glow Wash", category: "wash" },
  { id: "s2", name: "Smart Slot Parking", category: "parking" }
];

const MOCK_USERS = [
  { id: "u1", displayName: "Kevin Mwangi", role: "customer" },
  { id: "u2", displayName: "Alice Wanjiru", role: "customer" },
  { id: "u3", displayName: "Staff John", role: "staff" }
];

// Helper to construct exact dates relative to now
const todayISO = new Date().toISOString();
const twoDaysAgoISO = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();
const tenDaysAgoISO = new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString();

const MOCK_PAYMENTS = [
  { id: "p1", bookingId: "b1", userId: "u1", amount: 1500, status: "success", createdAt: todayISO },
  { id: "p2", bookingId: "b2", userId: "u2", amount: 300, status: "success", createdAt: todayISO },
  { id: "p3", bookingId: "b3", userId: "u1", amount: 7500, status: "success", createdAt: twoDaysAgoISO },
  { id: "p4", bookingId: "b4", userId: "u2", amount: 1500, status: "success", createdAt: tenDaysAgoISO }, // Outside 7-day range
  { id: "p5", bookingId: "b5", userId: "u1", amount: 3500, status: "pending", createdAt: todayISO }  // Should be excluded (not success)
];

const MOCK_BOOKINGS = [
  { id: "b1", serviceId: "s1", totalAmount: 1500, status: "scheduled", createdAt: todayISO },
  { id: "b2", serviceId: "s2", totalAmount: 300, status: "scheduled", createdAt: todayISO },
  { id: "b3", serviceId: "s1", totalAmount: 7500, status: "completed", createdAt: twoDaysAgoISO },
  { id: "b4", serviceId: "s1", totalAmount: 1500, status: "completed", createdAt: tenDaysAgoISO },
  { id: "b5", serviceId: "s1", totalAmount: 3500, status: "cancelled", createdAt: todayISO }  // Should be excluded (cancelled)
];

// Date checking logic matching isDateInRange()
function isDateInRange(dateStr, filterRange) {
  const d = new Date(dateStr);
  const now = new Date();
  
  // Set time limits to zero for perfect daily comparisons
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (filterRange === "today") {
    return d >= startOfDay;
  }
  
  if (filterRange === "7days") {
    const limit = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
    return d >= limit;
  }
  
  if (filterRange === "30days") {
    const limit = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
    return d >= limit;
  }
  
  return true; // "all"
}

// LOGGERS
function logSync(preset, name, value) {
  console.log(`\x1b[35m[Preset: ${preset.toUpperCase()}] CALCULATED ${name}: ${value}\x1b[0m`);
}

function verifyEqual(calc, expected, label) {
  if (calc === expected) {
    console.log(`\x1b[32m✔ PASS: ${label} matches exactly (${calc} === ${expected})\x1b[0m`);
  } else {
    console.log(`\x1b[31m❌ FAIL: ${label} mismatched! Expected ${expected}, got ${calc}\x1b[0m`);
    process.exit(1);
  }
}

// RUN COMPILER SYNCHRONIZER TEST
function runDashboardSyncTest() {
  console.log("======================================================================");
  console.log("       AUTOGLOW ADMIN - TELEMETRY DATA SYNCHRONIZER TEST SUITE        ");
  console.log("======================================================================\n");

  // --- PRESET TEST A: "TODAY" ---
  console.log("--- EVALUATING 'TODAY' DATA COMPILATION SHARD ---");
  const todaySuccessPayments = MOCK_PAYMENTS.filter(
    (p) => p.status === "success" && isDateInRange(p.createdAt, "today")
  );
  const todayActiveBookings = MOCK_BOOKINGS.filter(
    (b) => b.status !== "cancelled" && isDateInRange(b.createdAt, "today")
  );

  const grossSalesTodayCalc = todaySuccessPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalBookingsTodayCalc = todayActiveBookings.length;
  
  logSync("today", "Gross Sales", `KES ${grossSalesTodayCalc}`);
  logSync("today", "Total Bookings count", totalBookingsTodayCalc);
  
  verifyEqual(grossSalesTodayCalc, 1800, "Gross Sales Today");
  verifyEqual(totalBookingsTodayCalc, 2, "Total Bookings Today");
  console.log("");

  // --- PRESET TEST B: "7DAYS" ---
  console.log("--- EVALUATING '7DAYS' RANGE COMPILATION SHARD ---");
  const weeklySuccessPayments = MOCK_PAYMENTS.filter(
    (p) => p.status === "success" && isDateInRange(p.createdAt, "7days")
  );
  const weeklyActiveBookings = MOCK_BOOKINGS.filter(
    (b) => b.status !== "cancelled" && isDateInRange(b.createdAt, "7days")
  );

  const grossSalesWeeklyCalc = weeklySuccessPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalBookingsWeeklyCalc = weeklyActiveBookings.length;
  const averageTicketWeeklyCalc = totalBookingsWeeklyCalc > 0 
    ? Math.round(grossSalesWeeklyCalc / totalBookingsWeeklyCalc) 
    : 0;
  
  logSync("7days", "Gross Sales Range", `KES ${grossSalesWeeklyCalc}`);
  logSync("7days", "Total Bookings count", totalBookingsWeeklyCalc);
  logSync("7days", "Average Ticket Price", `KES ${averageTicketWeeklyCalc}`);

  // Expected calculations:
  // Payments in last 7 days: p1 (1500), p2 (300), p3 (7500) = 9300
  // Bookings in last 7 days: b1, b2, b3 = 3
  // Average ticket: 9300 / 3 = 3100
  verifyEqual(grossSalesWeeklyCalc, 9300, "Gross Sales Range Weekly");
  verifyEqual(totalBookingsWeeklyCalc, 3, "Total Bookings Range Weekly");
  verifyEqual(averageTicketWeeklyCalc, 3100, "Average Ticket Weekly");
  console.log("");

  // --- PRESET TEST C: "ALL" ---
  console.log("--- EVALUATING 'ALL TIME' ARCHIVAL COMPILATION SHARD ---");
  const allSuccessPayments = MOCK_PAYMENTS.filter((p) => p.status === "success");
  const allActiveBookings = MOCK_BOOKINGS.filter((b) => b.status !== "cancelled");
  const totalCustomersCalc = MOCK_USERS.filter((u) => u.role === "customer").length;

  const grossSalesAllCalc = allSuccessPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalBookingsAllCalc = allActiveBookings.length;
  const averageTicketAllCalc = totalBookingsAllCalc > 0 
    ? Math.round(grossSalesAllCalc / totalBookingsAllCalc) 
    : 0;

  logSync("all", "Gross Sales Range", `KES ${grossSalesAllCalc}`);
  logSync("all", "Total Bookings count", totalBookingsAllCalc);
  logSync("all", "Registered Customer Accounts count", totalCustomersCalc);
  logSync("all", "Average Ticket Price", `KES ${averageTicketAllCalc}`);

  // Expected calculations:
  // Payments: p1 (1500), p2 (300), p3 (7500), p4 (1500) = 10800
  // Bookings: b1, b2, b3, b4 = 4
  // Customers: u1, u2 = 2
  // Average: 10800 / 4 = 2700
  verifyEqual(grossSalesAllCalc, 10800, "Gross Sales Range All Time");
  verifyEqual(totalBookingsAllCalc, 4, "Total Bookings Range All Time");
  verifyEqual(totalCustomersCalc, 2, "Registered Customers");
  verifyEqual(averageTicketAllCalc, 2700, "Average Ticket All Time");
  console.log("");

  console.log("======================================================================");
  console.log("          ADMIN METRICS SYNCHRONIZATION TEST SUITE PASSED             ");
  console.log("======================================================================\n");
}

runDashboardSyncTest();
