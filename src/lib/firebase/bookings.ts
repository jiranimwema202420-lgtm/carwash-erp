import { where } from "firebase/firestore";
import { addDocToCol, queryDocsByConstraint, updateDocById } from "./firestore";
import { Booking, Ticket, Payment } from "@/types/models";

// Static settings
const MAX_SLOTS_PER_HOUR = 3;

/**
 * Checks slot availability by querying how many active bookings exist for a date/time.
 */
export async function checkSlotAvailability(
  serviceId: string,
  date: string,
  timeSlot: string
): Promise<boolean> {
  try {
    const activeBookings = await queryDocsByConstraint<Booking>(
      "bookings",
      where("serviceId", "==", serviceId),
      where("date", "==", date),
      where("timeSlot", "==", timeSlot),
      where("status", "!=", "cancelled")
    );
    
    return activeBookings.length < MAX_SLOTS_PER_HOUR;
  } catch (err) {
    console.error("Availability query failed, defaulting to true:", err);
    return true;
  }
}

/**
 * Validates if the user has an overlapping slot already scheduled (duplicate prevention).
 */
export async function validateUserBooking(
  userId: string,
  date: string,
  timeSlot: string
): Promise<boolean> {
  try {
    const userAppointments = await queryDocsByConstraint<Booking>(
      "bookings",
      where("userId", "==", userId),
      where("date", "==", date),
      where("timeSlot", "==", timeSlot),
      where("status", "in", ["scheduled", "in-progress"])
    );
    
    // Returns true if NO overlapping duplicate appointment exists
    return userAppointments.length === 0;
  } catch (err) {
    console.error("Duplicate verification failed, defaulting to true:", err);
    return true;
  }
}

/**
 * Core service to create a complete booking, payments, and tickets.
 */
export async function createBookingService(bookingData: {
  userId: string;
  serviceId: string;
  serviceName: string;
  date: string;
  timeSlot: string;
  totalAmount: number;
  customerName: string;
  phoneNumber: string;
  parkingSlotId?: string;
}): Promise<{ booking: Booking; ticket: Ticket; payment: Payment }> {
  
  // 1. Create central Booking document
  const bookingObj: Omit<Booking, "id"> = {
    userId: bookingData.userId,
    serviceId: bookingData.serviceId,
    date: bookingData.date,
    timeSlot: bookingData.timeSlot,
    status: "scheduled",
    totalAmount: bookingData.totalAmount,
    customerName: bookingData.customerName,
    phoneNumber: bookingData.phoneNumber,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const booking = await addDocToCol<Booking>("bookings", bookingObj);

  // 2. If Parking Reservation, lock selected parking slot status
  if (bookingData.parkingSlotId) {
    await updateDocById("parking_slots", bookingData.parkingSlotId, {
      status: "reserved",
      currentBookingId: booking.id
    });
  }

  // 3. Auto-generate printable Qr Ticket Pass
  const qrPassData: Omit<Ticket, "id"> = {
    bookingId: booking.id,
    userId: bookingData.userId,
    qrCodeString: `AUTOGLOW_TKT_${booking.id}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  const ticket = await addDocToCol<Ticket>("tickets", qrPassData);

  // 4. Record SAFARICOM M-Pesa push receipt
  const paymentObj: Omit<Payment, "id"> = {
    bookingId: booking.id,
    userId: bookingData.userId,
    amount: bookingData.totalAmount,
    phoneNumber: bookingData.phoneNumber,
    transactionId: `TXN_${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
    status: "success",
    createdAt: new Date().toISOString()
  };
  const payment = await addDocToCol<Payment>("payments", paymentObj);

  return { booking, ticket, payment };
}
