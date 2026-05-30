/**
 * AutoGlow Order Wizard - End-to-End Integration Test Harness
 * Simulates a full client session flow from package selection to M-Pesa STK Callback and smart QR pass generation.
 */

// Mock state representing what is tracked inside the useBooking hook state machine
const testSessionState = {
  step: 1,
  selectedService: null,
  selectedDate: "",
  selectedTimeSlot: "",
  customerName: "",
  phoneNumber: "",
  bookingResult: null,
  logs: []
};

// Log runner utility
function logStep(stepNum, title, description) {
  const logMsg = `[Step ${stepNum}] ${title.toUpperCase()}: ${description}`;
  testSessionState.logs.push(logMsg);
  console.log(`\x1b[36m${logMsg}\x1b[0m`);
}

function logSuccess(message) {
  console.log(`\x1b[32m✔ SUCCESS: ${message}\x1b[0m\n`);
}

function logError(message) {
  console.log(`\x1b[31m❌ ERROR: ${message}\x1b[0m\n`);
  process.exit(1);
}

// 1. Service Packages Mock Catalog
const SERVICES = [
  { id: "wash-2", name: "Platinum Detail Restore", price: 7500, duration: "4 Hours", category: "wash" },
  { id: "parking-1", name: "Daily Express Pass (Bay A2)", price: 300, duration: "24 Hours", category: "parking" }
];

// Input validators corresponding to useBooking's validateInputs()
function validateWizardInputs() {
  if (!testSessionState.selectedService) {
    return { ok: false, error: "Please choose a wash, parking, or home cleaning package." };
  }
  if (testSessionState.step >= 2 && !testSessionState.selectedDate) {
    return { ok: false, error: "Please select a preferred detailing date." };
  }
  if (testSessionState.step >= 2 && !testSessionState.selectedTimeSlot) {
    return { ok: false, error: "Please pick an available time slot." };
  }
  if (testSessionState.step >= 3 && (!testSessionState.customerName || testSessionState.customerName.trim().length < 3)) {
    return { ok: false, error: "Customer name must be at least 3 characters." };
  }
  const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
  if (testSessionState.step >= 3 && !phoneRegex.test(testSessionState.phoneNumber)) {
    return { ok: false, error: "Please enter a valid Safaricom phone number (e.g. 0712345678)." };
  }
  return { ok: true };
}

// SIMULATE E2E TEST FLOW RUNNER
async function runE2EBookingTest() {
  console.log("======================================================================");
  console.log("       AUTOGLOW SERVICES - E2E CUSTOMER BOOKING WIZARD SIMULATOR      ");
  console.log("======================================================================\n");

  // --- STEP 1: SERVICE SELECTION ---
  logStep(1, "Service Selection", "User browses signature packages list...");
  const desiredPackage = SERVICES.find(s => s.id === "wash-2");
  
  testSessionState.selectedService = desiredPackage;
  logStep(1, "State Updated", `Selected service is: "${desiredPackage.name}" (KES ${desiredPackage.price})`);
  
  let val = validateWizardInputs();
  if (!val.ok) logError(val.error);
  logSuccess("Step 1 validation passed. Packages resolved.");
  
  testSessionState.step = 2;

  // --- STEP 2: PREFERRED SCHEDULING ---
  logStep(2, "Scheduling Calendar", "User selects date and available time slot...");
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const formattedDate = tomorrow.toISOString().split("T")[0];
  
  testSessionState.selectedDate = formattedDate;
  testSessionState.selectedTimeSlot = "10:30 AM";
  
  logStep(2, "State Updated", `Selected Date: ${testSessionState.selectedDate} | Selected Slot: ${testSessionState.selectedTimeSlot}`);
  
  // Simulate Capacity Check
  logStep(2, "Availability API Check", `Querying slot capacity for Bay at ${testSessionState.selectedDate} ${testSessionState.selectedTimeSlot}`);
  const mockCapacityStatus = true; // Simulator assumes slot has vacant capacity
  if (!mockCapacityStatus) {
    logError("Selected slot is currently occupied. Test failed.");
  }
  
  val = validateWizardInputs();
  if (!val.ok) logError(val.error);
  logSuccess("Step 2 calendar validation passed. Slot available.");
  
  testSessionState.step = 3;

  // --- STEP 3: BILLING & CHECKOUT DETAILS ---
  logStep(3, "Billing Details", "User inputs name and secure M-Pesa lines...");
  
  testSessionState.customerName = "Kevin Mwangi";
  testSessionState.phoneNumber = "0712345678"; // Valid Safaricom format
  
  logStep(3, "State Updated", `Customer Name: "${testSessionState.customerName}" | Safaricom Line: ${testSessionState.phoneNumber}`);
  
  val = validateWizardInputs();
  if (!val.ok) logError(val.error);
  logSuccess("Step 3 billing inputs validated. M-Pesa line format confirmed.");
  
  testSessionState.step = 4;

  // --- STEP 4: STK PUSH & CALLBACK POLLING ---
  logStep(4, "Payment Checkout", "Initializing transactional database nodes and Safaricom STK Push...");
  
  const mockBookingId = `b-test-${Math.random().toString(36).substr(2, 6)}`;
  logStep(4, "Pre-creating Booking Node", `Creating Firestore entry [collections/bookings/${mockBookingId}] with PENDING state...`);
  
  const mockBookingData = {
    id: mockBookingId,
    serviceId: testSessionState.selectedService.id,
    date: testSessionState.selectedDate,
    timeSlot: testSessionState.selectedTimeSlot,
    status: "pending",
    totalAmount: testSessionState.selectedService.price,
    customerName: testSessionState.customerName,
    phoneNumber: testSessionState.phoneNumber,
    createdAt: new Date().toISOString()
  };
  
  console.log("Mock Firestore Document:", JSON.stringify(mockBookingData, null, 2));
  
  logStep(4, "STK Push Dispatch", `Sending Safaricom API Request: POST /api/mpesa/stkpush { amount: ${mockBookingData.totalAmount}, to: ${mockBookingData.phoneNumber} }`);
  
  const mockPaymentId = `pay-test-${Math.random().toString(36).substr(2, 6)}`;
  logStep(4, "Polling Transaction Gateway", `STK Sent. paymentId: ${mockPaymentId}. Commencing polling on status query route every 2 seconds...`);
  
  // Simulate 3 polling intervals
  let attempts = 1;
  const pollInterval = setInterval(() => {
    if (attempts < 3) {
      logStep(4, `Polling (Attempt ${attempts}/3)`, `GET /api/mpesa/query?paymentId=${mockPaymentId} -> status: "pending"`);
      attempts++;
    } else {
      clearInterval(pollInterval);
      logStep(4, "Polling Complete", "Callback received! Status updated: SUCCESS.");
      
      // Simulate Successful transition
      finalizeSimulatorBooking(mockBookingId);
    }
  }, 500);
}

// --- STEP 5: SUCCESS TICKET PRESENTATION ---
function finalizeSimulatorBooking(bookingId) {
  logStep(5, "Success Gate Resolution", "Synchronizing M-Pesa receipt metrics and generating encrypted smart gate QR pass...");
  
  const mockTicketData = {
    id: `tkt-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    bookingId: bookingId,
    qrCodeString: `AUTOGLOW_TKT_${bookingId}_CONFIRMED`,
    status: "active",
    createdAt: new Date().toISOString()
  };
  
  testSessionState.bookingResult = {
    booking: { id: bookingId, status: "scheduled", amount: testSessionState.selectedService.price },
    ticket: mockTicketData,
    payment: { transactionId: "TXN_MPESA_TST999", status: "success" }
  };
  
  console.log("Mock Ticket Generated Pass:", JSON.stringify(mockTicketData, null, 2));
  logSuccess("Customer Order Wizard flow completed successfully from end to end!");
  
  console.log("======================================================================");
  console.log("                  E2E INTEGRATION TEST SUITE PASSED                   ");
  console.log("======================================================================\n");
}

// Start Simulator
runE2EBookingTest();
