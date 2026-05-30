"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "@/providers/ToastProvider";
import { Ticket, TicketStatus } from "@/types/models";
import { 
  queryTicketsByUser, 
  validateTicketCode, 
  markTicketUsed 
} from "@/lib/firebase/tickets";
import { updateDocById } from "@/lib/firebase/firestore";

export function useTickets() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUserTickets = useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const fetchedTickets = await queryTicketsByUser(userId);
      setTickets(fetchedTickets);
    } catch (err) {
      console.error("Error fetching user tickets:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch automatically on mount or user change
  useEffect(() => {
    if (user?.uid) {
      fetchUserTickets(user.uid);
    } else {
      setTickets([]);
    }
  }, [user, fetchUserTickets]);

  /**
   * Refreshes the active user's tickets
   */
  const refreshTickets = useCallback(async () => {
    if (user?.uid) {
      await fetchUserTickets(user.uid);
    }
  }, [user, fetchUserTickets]);

  /**
   * Staff operation: Validate ticket QR and process check-in
   */
  const validateAndProcessScan = useCallback(async (qrCodeString: string) => {
    try {
      const validation = await validateTicketCode(qrCodeString);
      
      if (!validation.isValid) {
        error(validation.reason || "Ticket validation failed.");
        return { success: false, validation };
      }

      const { ticket, booking } = validation;
      if (!ticket || !booking) {
        error("Missing ticket or booking data payload.");
        return { success: false, validation };
      }

      // Process check-in (mark used in database)
      await markTicketUsed(ticket.id, booking.id);
      success(`Access Granted! Ticket signature checked in successfully.`);
      
      return { success: true, validation };
    } catch (err) {
      console.error("Scanning process failed:", err);
      error("Verification exception occurred.");
      return { success: false, error: err };
    }
  }, [success, error]);

  /**
   * Cancels a ticket (marking it cancelled in Firestore)
   */
  const cancelTicket = useCallback(async (ticketId: string, bookingId: string) => {
    setLoading(true);
    try {
      await updateDocById("tickets", ticketId, { status: "cancelled" as TicketStatus });
      await updateDocById("bookings", bookingId, { status: "cancelled" });
      
      success("Ticket cancelled successfully.");
      
      if (user?.uid) {
        await fetchUserTickets(user.uid);
      }
      return true;
    } catch (err) {
      console.error("Failed to cancel ticket:", err);
      error("Failed to cancel ticket.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, fetchUserTickets, success, error]);

  return {
    tickets,
    loading,
    refreshTickets,
    validateAndProcessScan,
    cancelTicket
  };
}

export default useTickets;
