"use client";

import { useState, useEffect, useCallback } from "react";
import { subscribeToParkingSlots } from "@/lib/firebase/realtime";
import { ParkingSlot, Booking } from "@/types/models";
import { updateDocById } from "@/lib/firebase/firestore";

export function useRealtimeParking() {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToParkingSlots((updatedSlots) => {
      setSlots(updatedSlots);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Split locations: Kilimani has IDs starting with 'k' or bayNumber 'Bay', Runda has 'r' or 'Studio/Foam'
  // Let's filter dynamically
  const getSlotsByLocation = useCallback((location: "kilimani" | "runda") => {
    return slots.filter((s) => {
      if (location === "kilimani") {
        return s.id.startsWith("k") || s.id.startsWith("bay");
      } else {
        return s.id.startsWith("r") || s.id.startsWith("studio") || s.id.startsWith("foam") || s.id.startsWith("dry");
      }
    });
  }, [slots]);

  const allocateSlotToBooking = useCallback(async (slotId: string, status: "occupied" | "reserved" | "available", bookingId: string) => {
    await updateDocById<ParkingSlot>("parking_slots", slotId, {
      status,
      currentBookingId: bookingId,
      updatedAt: new Date().toISOString()
    });

    if (status === "occupied") {
      try {
        const { getDocById } = await import("@/lib/firebase/firestore");
        const { sendWhatsAppMessage } = await import("@/lib/notifications/whatsapp");
        const booking = await getDocById<Booking>("bookings", bookingId);
        if (booking && booking.phoneNumber) {
          let optIn = true;
          if (booking.userId) {
            const userProfile = await getDocById<{ whatsappOptIn?: boolean }>("users", booking.userId);
            if (userProfile && userProfile.whatsappOptIn === false) {
              optIn = false;
            }
          }
          if (optIn) {
            await sendWhatsAppMessage(booking.phoneNumber, "bay_allocated", {
              customerName: booking.customerName || "Customer",
              bayNumber: slotId,
              bookingId: bookingId
            });
          }
        }
      } catch (wsErr) {
        console.error("Failed to dispatch WhatsApp allocation alert:", wsErr);
      }
    }
  }, []);

  const releaseSlot = useCallback(async (slotId: string) => {
    await updateDocById<ParkingSlot>("parking_slots", slotId, {
      status: "available",
      currentBookingId: "",
      updatedAt: new Date().toISOString()
    });
  }, []);

  return {
    slots,
    loading,
    getSlotsByLocation,
    allocateSlotToBooking,
    releaseSlot
  };
}

export default useRealtimeParking;
