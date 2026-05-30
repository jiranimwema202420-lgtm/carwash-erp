"use client";

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "@/providers/ToastProvider";
import { checkSlotAvailability, validateUserBooking } from "@/lib/firebase/bookings";
import { addDocToCol, updateDocById } from "@/lib/firebase/firestore";
import { Booking, Ticket, Payment } from "@/types/models";
import { queueOfflineBooking } from "@/lib/observability/pwaSync";

export interface ServiceSelection {
  id: string;
  name: string;
  price: number;
  duration: string;
  category: "wash" | "parking" | "home";
  description: string;
}

export function useBooking() {
  const { user, profile } = useAuth();
  const { success, error, warning } = useToast();

  const [step, setStep] = useState<number>(1);
  const [selectedServices, setSelectedServices] = useState<ServiceSelection[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  
  const [customerName, setCustomerName] = useState<string>("");
  const [phoneNumber, setPhoneNumber] = useState<string>("");
  
  const [loading, setLoading] = useState<boolean>(false);
  const [bookingResult, setBookingResult] = useState<{
    booking: Booking;
    ticket: Ticket;
    payment: Payment;
  } | null>(null);

  // Backward-compatibility accessor
  const selectedService = selectedServices[0] || null;
  const setSelectedService = (service: ServiceSelection | null) => {
    setSelectedServices(service ? [service] : []);
  };

  // Sync client profile details automatically if logged in
  useEffect(() => {
    if (profile) {
      setCustomerName(profile.displayName || "");
      setPhoneNumber(profile.phoneNumber || "");
    }
  }, [profile]);

  const resetBooking = useCallback(() => {
    setStep(1);
    setSelectedServices([]);
    setSelectedDate("");
    setSelectedTimeSlot("");
    setBookingResult(null);
    if (profile) {
      setCustomerName(profile.displayName || "");
      setPhoneNumber(profile.phoneNumber || "");
    } else {
      setCustomerName("");
      setPhoneNumber("");
    }
  }, [profile]);

  const validateInputs = () => {
    if (selectedServices.length === 0) {
      error("Please choose at least one wash, parking, or home cleaning package.");
      return false;
    }
    if (step >= 2 && !selectedDate) {
      error("Please select a preferred detailing date.");
      return false;
    }
    if (step >= 2 && !selectedTimeSlot) {
      error("Please pick an available time slot.");
      return false;
    }
    if (step >= 3 && (!customerName || customerName.trim().length < 3)) {
      error("Customer name must be at least 3 characters.");
      return false;
    }
    const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
    if (step >= 3 && !phoneRegex.test(phoneNumber)) {
      error("Please enter a valid Safaricom phone number (e.g. 0712345678).");
      return false;
    }
    return true;
  };

  const handleNextStep = async () => {
    if (!validateInputs()) return;

    if (step === 2) {
      // Check slot availability dynamically for all selected services
      setLoading(true);
      for (const service of selectedServices) {
        const isAvailable = await checkSlotAvailability(
          service.id,
          selectedDate,
          selectedTimeSlot
        );
        if (!isAvailable) {
          setLoading(false);
          warning(`The slot for "${service.name}" has reached capacity limit! Please select another time or date.`);
          return;
        }
      }
      setLoading(false);
    }

    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const triggerBookingCheckout = async () => {
    if (!validateInputs()) return;
    
    const totalAmount = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const combinedServiceId = selectedServices.map((s) => s.id).join(",");
    const combinedServiceName = selectedServices.map((s) => s.name).join(" + ");

    // PWA Offline Interceptor
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      const userId = user?.uid || "guest-anonymous-123";
      queueOfflineBooking({
        userId,
        customerName,
        phoneNumber,
        serviceId: combinedServiceId,
        serviceName: combinedServiceName,
        totalAmount: totalAmount,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        notes: "Scheduled offline via AutoGlow PWA shell."
      });
      
      warning("Connectivity offline. Booking queued locally and will sync when network returns!");
      setStep(1);
      window.location.href = "/offline";
      return;
    }

    setLoading(true);
    setStep(4); // Advance to M-Pesa STK waiting view

    const userId = user?.uid || "guest-anonymous-123";

    // 1. Verify Duplicate Appointments
    const isClean = await validateUserBooking(userId, selectedDate, selectedTimeSlot);
    if (!isClean) {
      setLoading(false);
      setStep(3);
      warning("Duplicate appointment detected! You already scheduled an outstanding session for this slot.");
      return;
    }

    const bookingId = `b-${Math.random().toString(36).substr(2, 9)}`;

    try {
      // 2. Pre-create PENDING Booking document in Firestore
      const booking = await addDocToCol<Booking>("bookings", {
        id: bookingId,
        userId,
        serviceId: combinedServiceId,
        date: selectedDate,
        timeSlot: selectedTimeSlot,
        status: "scheduled",
        totalAmount: totalAmount,
        customerName,
        phoneNumber,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      // 3. Request M-Pesa STK Push from server API
      const stkResponse = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumber,
          amount: totalAmount,
          bookingId,
          userId
        })
      });

      const stkData = await stkResponse.json();
      if (!stkResponse.ok || !stkData.success) {
        throw new Error(stkData.error || "M-Pesa payment prompt generation failed.");
      }

      const paymentId = stkData.paymentId;
      
      // 4. Poll Firestore Query status every 2 seconds
      const pollTimer = setInterval(async () => {
        try {
          const queryResponse = await fetch(`/api/mpesa/query?paymentId=${paymentId}`);
          const queryData = await queryResponse.json();

          if (queryData.status === "success") {
            clearInterval(pollTimer);
            
            // Auto-generate printable Qr Ticket Pass document in Firestore
            const ticket = await addDocToCol<Ticket>("tickets", {
              bookingId,
              userId,
              qrCodeString: `AUTOGLOW_TKT_${bookingId}_${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
              status: "active",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });

            // Update booking doc status to scheduled in Firestore
            await updateDocById("bookings", bookingId, {
              status: "scheduled"
            });

            const freshBooking = { ...booking, status: "scheduled" as const };

            setBookingResult({
              booking: freshBooking,
              ticket,
              payment: queryData.payment
            });

            setStep(5); // Transition to Ticket success viewport
            success("M-Pesa payment verified! Entry pass generated.");
            setLoading(false);
          } else if (queryData.status === "failed") {
            clearInterval(pollTimer);
            error("M-Pesa transaction was declined by user.");
            setStep(3);
            setLoading(false);
          }
        } catch (pollErr) {
          console.error("Polling database update failed:", pollErr);
        }
      }, 2000);

      // Timeout boundary after 40 seconds
      setTimeout(() => {
        clearInterval(pollTimer);
        if (loading) {
          warning("Transaction timed out. Check Safaricom network coverage and retry.");
          setStep(3);
          setLoading(false);
        }
      }, 40000);

    } catch (err: unknown) {
      console.error("STK Checkout error loop:", err);
      error(err instanceof Error ? err.message : "M-Pesa prompt failed. Retry.");
      setStep(3);
      setLoading(false);
    }
  };

  return {
    step,
    setStep,
    selectedService,
    setSelectedService,
    selectedServices,
    setSelectedServices,
    selectedDate,
    setSelectedDate,
    selectedTimeSlot,
    setSelectedTimeSlot,
    customerName,
    setCustomerName,
    phoneNumber,
    setPhoneNumber,
    loading,
    bookingResult,
    resetBooking,
    handleNextStep,
    handlePrevStep,
    triggerBookingCheckout
  };
}

export default useBooking;
