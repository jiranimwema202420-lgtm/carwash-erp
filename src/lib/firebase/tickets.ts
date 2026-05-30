import { where } from "firebase/firestore";
import { 
  getDocById, 
  updateDocById, 
  queryDocsByConstraint, 
  getAllDocsFromCol 
} from "./firestore";
import { Ticket, Booking, TicketStatus } from "@/types/models";

/**
 * Fetches a single ticket by its ID
 */
export async function getTicketById(ticketId: string): Promise<Ticket | null> {
  return getDocById<Ticket>("tickets", ticketId);
}

/**
 * Fetches a ticket by its linked booking ID
 */
export async function getTicketByBookingId(bookingId: string): Promise<Ticket | null> {
  const tickets = await queryDocsByConstraint<Ticket>("tickets", where("bookingId", "==", bookingId));
  // In sandbox fallback, filter manually for complete safety
  const filtered = tickets.filter((t) => t.bookingId === bookingId);
  return filtered.length > 0 ? filtered[0] : null;
}

/**
 * Fetches all tickets belonging to a user
 */
export async function queryTicketsByUser(userId: string): Promise<Ticket[]> {
  const tickets = await queryDocsByConstraint<Ticket>("tickets", where("userId", "==", userId));
  // In sandbox fallback, filter manually for complete safety
  return tickets.filter((t) => t.userId === userId);
}

export interface TicketValidationResult {
  isValid: boolean;
  reason?: string;
  ticket?: Ticket;
  booking?: Booking;
}

/**
 * Validates a ticket QR code signature and returns status checks.
 */
export async function validateTicketCode(qrCodeString: string): Promise<TicketValidationResult> {
  try {
    const allTickets = await getAllDocsFromCol<Ticket>("tickets");
    const ticket = allTickets.find((t) => t.qrCodeString === qrCodeString);

    if (!ticket) {
      return { isValid: false, reason: "Ticket signature not found in database." };
    }

    const booking = await getDocById<Booking>("bookings", ticket.bookingId);
    if (!booking) {
      return { isValid: false, reason: "Linked booking record is missing in database.", ticket };
    }

    // Check ticket status
    if (ticket.status === "used") {
      return { 
        isValid: false, 
        reason: `Ticket was already checked in on ${ticket.checkedInAt ? new Date(ticket.checkedInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "unknown time"}.`, 
        ticket, 
        booking 
      };
    }
    if (ticket.status === "cancelled") {
      return { isValid: false, reason: "Ticket has been cancelled.", ticket, booking };
    }
    if (ticket.status === "expired") {
      return { isValid: false, reason: "Ticket has expired.", ticket, booking };
    }

    // Check date-based expiry (e.g. past dates could be soft expired)
    const bookingDate = new Date(booking.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    bookingDate.setHours(0, 0, 0, 0);
    
    if (bookingDate < today) {
      // Auto-expire in database for accuracy
      await updateDocById("tickets", ticket.id, { status: "expired" as TicketStatus });
      ticket.status = "expired";
      return { isValid: false, reason: "Ticket has expired (scheduled slot date is in the past).", ticket, booking };
    }

    if (booking.status === "cancelled") {
      await updateDocById("tickets", ticket.id, { status: "cancelled" as TicketStatus });
      ticket.status = "cancelled";
      return { isValid: false, reason: "The booking associated with this ticket was cancelled.", ticket, booking };
    }

    return { isValid: true, ticket, booking };
  } catch (err) {
    console.error("Ticket validation failed:", err);
    return { isValid: false, reason: "Internal validation service exception." };
  }
}

/**
 * Marks a ticket as USED and updates the linked booking to 'in-progress'
 */
export async function markTicketUsed(ticketId: string, bookingId: string): Promise<void> {
  const checkInTime = new Date().toISOString();
  await updateDocById("tickets", ticketId, {
    status: "used" as TicketStatus,
    checkedInAt: checkInTime,
    updatedAt: checkInTime
  });

  await updateDocById("bookings", bookingId, {
    status: "in-progress",
    updatedAt: checkInTime
  });
}
