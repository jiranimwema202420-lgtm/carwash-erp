"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "@/providers/ToastProvider";
import { Notification } from "@/types/models";
import { subscribeToNotifications } from "@/lib/firebase/realtime";
import { markAllReadForUser, deleteNotification } from "@/lib/firebase/notifications";

export function useNotifications() {
  const { user } = useAuth();
  const { info } = useToast();
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Keep track of already notified alert IDs to prevent double toast alerts
  const processedIdsRef = useRef<Set<string>>(new Set());
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    if (!user?.uid) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      processedIdsRef.current.clear();
      isInitialMountRef.current = true;
      return;
    }

    setLoading(true);

    // Subscribe to realtime streams
    const unsubscribe = subscribeToNotifications(user.uid, (updatedNotifs) => {
      setNotifications(updatedNotifs);
      
      const unread = updatedNotifs.filter((n) => !n.read);
      setUnreadCount(unread.length);
      setLoading(false);

      // Check for newly added unread notifications to trigger live toast
      if (!isInitialMountRef.current) {
        unread.forEach((n) => {
          if (!processedIdsRef.current.has(n.id)) {
            processedIdsRef.current.add(n.id);
            // Trigger a beautiful floating toast!
            info(`${n.title}: ${n.message}`);
          }
        });
      } else {
        // Mark all existing unread notices as "processed" on mount so we don't trigger past notices
        unread.forEach((n) => processedIdsRef.current.add(n.id));
        isInitialMountRef.current = false;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user, info]);

  /**
   * Action: Mark all unread notices for the active user as read
   */
  const markAllAsRead = useCallback(async () => {
    if (!user?.uid) return;
    await markAllReadForUser(user.uid);
  }, [user]);

  /**
   * Action: Delete an alert document
   */
  const deleteAlert = useCallback(async (notificationId: string) => {
    await deleteNotification(notificationId);
    // Remove from processed tracking set just in case
    processedIdsRef.current.delete(notificationId);
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    markAllAsRead,
    deleteAlert
  };
}

export default useNotifications;
