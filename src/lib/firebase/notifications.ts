import { addDocToCol, updateDocById, deleteDocById, queryDocsByConstraint } from "./firestore";
import { Notification } from "@/types/models";
import { where } from "firebase/firestore";

/**
 * Creates and stores a new notification in Firestore.
 */
export async function createNotification(
  userId: string,
  title: string,
  message: string
): Promise<Notification> {
  const notifObj: Omit<Notification, "id"> = {
    userId,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString()
  };

  return addDocToCol<Notification>("notifications", notifObj);
}

/**
 * Marks a single notification as read.
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
  await updateDocById<Notification>("notifications", notificationId, {
    read: true
  });
}

/**
 * Marks all unread notifications for a specific user as read.
 */
export async function markAllReadForUser(userId: string): Promise<void> {
  try {
    const unread = await queryDocsByConstraint<Notification>(
      "notifications",
      where("userId", "==", userId),
      where("read", "==", false)
    );

    // Filter for sandbox fallback
    const filteredUnread = unread.filter((n) => n.userId === userId && !n.read);

    // Parallel updates
    await Promise.all(
      filteredUnread.map((notif) =>
        updateDocById<Notification>("notifications", notif.id, { read: true })
      )
    );
  } catch (err) {
    console.error("Failed to mark all notifications as read:", err);
  }
}

/**
 * Deletes a notification by its document ID.
 */
export async function deleteNotification(notificationId: string): Promise<void> {
  await deleteDocById("notifications", notificationId);
}
