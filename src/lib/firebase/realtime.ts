import { 
  collection, 
  query, 
  where, 
  onSnapshot
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "./client";
import { Notification, Booking, ParkingSlot } from "@/types/models";
import { getAllDocsFromCol } from "./firestore";

export type Unsubscribe = () => void;

/**
 * Subscribes to real-time notifications for a specific user.
 * Supports hot-reloaded WebSockets in production and active query-polling in sandbox mode.
 */
export function subscribeToNotifications(
  userId: string,
  onUpdate: (notifications: Notification[]) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", userId)
    );

    return onSnapshot(q, (snapshot) => {
      const notifications: Notification[] = [];
      snapshot.forEach((doc) => {
        notifications.push({ id: doc.id, ...doc.data() } as Notification);
      });
      // Sort newest first
      notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(notifications);
    });
  }

  // Sandbox Polling Fallback Emulator (Ultra-responsive client sync)
  let lastSerialized = "";
  const interval = setInterval(async () => {
    try {
      const notifs = await getAllDocsFromCol<Notification>("notifications");
      const filtered = notifs.filter((n) => n.userId === userId);
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      const serialized = JSON.stringify(filtered);
      if (serialized !== lastSerialized) {
        lastSerialized = serialized;
        onUpdate(filtered);
      }
    } catch (err) {
      console.error("[Sandbox Realtime] Notification sync error:", err);
    }
  }, 750);

  return () => clearInterval(interval);
}

/**
 * Subscribes to real-time booking status streams.
 * Crucial for synchronizing gate scans or technicians checking off jobs in real-time.
 */
export function subscribeToBookings(
  userId: string,
  role: string,
  onUpdate: (bookings: Booking[]) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, "bookings");
    const q = role === "customer" 
      ? query(colRef, where("userId", "==", userId))
      : colRef; // Admins / Staff listen to everything

    return onSnapshot(q, (snapshot) => {
      const bookings: Booking[] = [];
      snapshot.forEach((doc) => {
        bookings.push({ id: doc.id, ...doc.data() } as Booking);
      });
      // Sort newest first
      bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onUpdate(bookings);
    });
  }

  // Sandbox Polling Fallback Emulator (Checks local memory slots)
  let lastSerialized = "";
  const interval = setInterval(async () => {
    try {
      const allBookings = await getAllDocsFromCol<Booking>("bookings");
      const filtered = role === "customer" 
        ? allBookings.filter((b) => b.userId === userId)
        : allBookings;

      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const serialized = JSON.stringify(filtered);
      if (serialized !== lastSerialized) {
        lastSerialized = serialized;
        onUpdate(filtered);
      }
    } catch (err) {
      console.error("[Sandbox Realtime] Booking sync error:", err);
    }
  }, 800);

  return () => clearInterval(interval);
}

/**
 * Subscribes to smart parking slots for active reservation tracking.
 */
export function subscribeToParkingSlots(
  onUpdate: (slots: ParkingSlot[]) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, "parking_slots");

    return onSnapshot(colRef, (snapshot) => {
      const slots: ParkingSlot[] = [];
      snapshot.forEach((doc) => {
        slots.push({ id: doc.id, ...doc.data() } as ParkingSlot);
      });
      slots.sort((a, b) => a.bayNumber.localeCompare(b.bayNumber));
      onUpdate(slots);
    });
  }

  // Sandbox Polling Fallback Emulator (Dynamic tracking)
  let lastSerialized = "";
  const interval = setInterval(async () => {
    try {
      const slots = await getAllDocsFromCol<ParkingSlot>("parking_slots");
      slots.sort((a, b) => a.bayNumber.localeCompare(b.bayNumber));

      const serialized = JSON.stringify(slots);
      if (serialized !== lastSerialized) {
        lastSerialized = serialized;
        onUpdate(slots);
      }
    } catch (err) {
      console.error("[Sandbox Realtime] Parking slots sync error:", err);
    }
  }, 900);

  return () => clearInterval(interval);
}

import { LogEntry } from "@/lib/observability/logger";

/**
 * Subscribes to real-time telemetry logs.
 * Crucial for the real-time Observability Command Center Dashboard.
 */
export function subscribeToLogs(
  onUpdate: (logs: LogEntry[]) => void
): Unsubscribe {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, "logs");
    
    return onSnapshot(colRef, (snapshot) => {
      const logs: LogEntry[] = [];
      snapshot.forEach((doc) => {
        logs.push({ id: doc.id, ...doc.data() } as LogEntry);
      });
      // Sort newest first
      logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      onUpdate(logs);
    });
  }

  // Sandbox Polling Fallback Emulator (Checks local logs table)
  let lastSerialized = "";
  const interval = setInterval(async () => {
    try {
      const allLogs = await getAllDocsFromCol<LogEntry>("logs");
      allLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      const serialized = JSON.stringify(allLogs);
      if (serialized !== lastSerialized) {
        lastSerialized = serialized;
        onUpdate(allLogs);
      }
    } catch (err) {
      console.error("[Sandbox Realtime] Logs sync error:", err);
    }
  }, 950);

  return () => clearInterval(interval);
}

