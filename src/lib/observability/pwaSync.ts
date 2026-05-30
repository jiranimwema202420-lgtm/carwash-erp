/**
 * AutoGlow Services - PWA Background Synchronization Manager
 * Saves offline bookings in a local queue and compiles them to Firestore when network link returns.
 */

import { addDocToCol } from "@/lib/firebase/firestore";
import { Booking } from "@/types/models";
import { logger } from "./logger";
import { trackAnalyticsEvent } from "./firebaseTracker";

export interface QueuedBooking {
  id: string;
  userId: string;
  customerName: string;
  phoneNumber: string;
  serviceId: string;
  serviceName: string;
  totalAmount: number;
  date: string;
  timeSlot: string;
  createdAt: string;
  notes?: string;
}

const OFFLINE_QUEUE_KEY = "offline_bookings";

/**
 * Pushes a new booking request to the local offline synchronization queue
 */
export function queueOfflineBooking(booking: Omit<QueuedBooking, "id" | "createdAt">): QueuedBooking {
  const generatedId = `off_bk_${Math.random().toString(36).substr(2, 8)}`;
  
  const queuedItem: QueuedBooking = {
    ...booking,
    id: generatedId,
    createdAt: new Date().toISOString()
  };

  try {
    const existing = localStorage.getItem(OFFLINE_QUEUE_KEY);
    const list: QueuedBooking[] = existing ? JSON.parse(existing) : [];
    list.push(queuedItem);
    
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(list));
    
    logger.warn("booking", `Network unavailable. Booked service queued offline locally: ${queuedItem.serviceName}`, {
      bookingId: generatedId
    });
    trackAnalyticsEvent("booking_queued_offline", { service_id: booking.serviceId });
    
  } catch (err) {
    console.error("[PWA Sync] Failed to queue offline booking payload:", err);
  }

  return queuedItem;
}

/**
 * Flushes the local offline queue and syncs entries to Firestore
 */
export async function syncOfflineBookings(onSyncComplete?: (count: number) => void): Promise<number> {
  if (typeof window === "undefined" || !navigator.onLine) {
    return 0;
  }

  try {
    const existing = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!existing) return 0;

    const list: QueuedBooking[] = JSON.parse(existing);
    if (list.length === 0) return 0;

    logger.info("system", `Internet link restored. Processing ${list.length} queued offline bookings...`);
    
    let syncCount = 0;
    
    for (const item of list) {
      // Stripped category parameters for firestore models
      const { serviceName: _serviceName, ...cleanBooking } = item;
      
      // Post to Firestore
      await addDocToCol<Booking>("bookings", {
        ...cleanBooking,
        status: "scheduled", // Set default active scheduled status
        updatedAt: new Date().toISOString()
      });
      
      syncCount++;
      logger.info("booking", `Offline Booking successfully compiled to remote database: ${item.serviceName}`);
    }

    // Clear local storage queue
    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    
    // Trigger desktop notification if permitted
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification("AutoGlow Synchronized", {
            body: `Successfully synced ${syncCount} offline booking appointments to our servers!`,
            icon: "/next.svg"
          });
        });
      } catch (e) {
        // Safe bypass
      }
    }

    trackAnalyticsEvent("pwa_sync_completed", { synced_count: syncCount });
    
    if (onSyncComplete) {
      onSyncComplete(syncCount);
    }

    return syncCount;
  } catch (err) {
    logger.error("error", "PWA Background Sync failed to synchronize bookings:", err);
    return 0;
  }
}

// Bind centralized network observer client-side
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    // Automatically attempt syncing offline records when online event fires
    setTimeout(() => {
      syncOfflineBookings();
    }, 1500); // 1.5s delay to let network channels settle down
  });
}
