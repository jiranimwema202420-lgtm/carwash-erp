/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * AutoGlow Services - PWA React Telemetry Hook
 * Interfaces with service worker registration, install prompts, standalone states, and iOS detectors.
 */

import { useState, useEffect, useCallback } from "react";
import { logger } from "@/lib/observability/logger";
import { trackAnalyticsEvent } from "@/lib/observability/firebaseTracker";

export function usePwa() {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isIos, setIsIos] = useState(false);
  const [showIosTip, setShowIosTip] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  // 1. Service worker registration & dynamic standalone/connection state binders
  useEffect(() => {
    if (typeof window === "undefined") return;

    // A. Bind online/offline window listeners
    const updateOnlineStatus = () => {
      const status = window.navigator.onLine;
      setIsOnline(status);
      logger.info("system", `PWA client went ${status ? "ONLINE" : "OFFLINE"}.`);
    };

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    updateOnlineStatus();

    // B. Detect Standalone status (PWA launched)
    const checkStandalone = () => {
      const isWindowStandalone = window.matchMedia("(display-mode: standalone)").matches;
      const isNavStandalone = (window.navigator as any).standalone === true;
      setIsStandalone(isWindowStandalone || isNavStandalone);
    };
    checkStandalone();

    // C. Register Service Worker cleanly
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("[PWA Hook] Service Worker registered with scope:", registration.scope);
          })
          .catch((err) => {
            console.warn("[PWA Hook] Service Worker registration failed:", err);
          });
      });
    }

    // D. Capture browser PWA Install event (Chrome / Android)
    const captureInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      trackAnalyticsEvent("pwa_install_available");
    };

    window.addEventListener("beforeinstallprompt", captureInstallPrompt);

    // E. Detect iOS Safari
    const detectIos = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isApple = /iphone|ipad|ipod/.test(userAgent);
      
      const isWindowStandalone = window.matchMedia("(display-mode: standalone)").matches;
      const isNavStandalone = (window.navigator as any).standalone === true;
      const launchedStandalone = isWindowStandalone || isNavStandalone;

      const iosDevice = isApple && !launchedStandalone;
      setIsIos(iosDevice);
    };
    detectIos();

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
      window.removeEventListener("beforeinstallprompt", captureInstallPrompt);
    };
  }, []);

  /**
   * Prompts standard install dialog (Android/Chrome)
   */
  const triggerInstallPrompt = useCallback(async () => {
    if (!deferredPrompt) {
      // If iOS, open custom overlay walkthrough tips
      if (isIos) {
        setShowIosTip(true);
      }
      return;
    }

    try {
      trackAnalyticsEvent("pwa_install_initiated");
      deferredPrompt.prompt();

      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === "accepted") {
        logger.info("system", "User accepted the AutoGlow Services PWA installation.");
        trackAnalyticsEvent("pwa_install_success");
        setIsInstallable(false);
      } else {
        logger.info("system", "User declined the AutoGlow Services PWA installation.");
        trackAnalyticsEvent("pwa_install_declined");
      }
      setDeferredPrompt(null);
    } catch (err) {
      console.warn("[PWA Hook] Install prompt failed to display:", err);
    }
  }, [deferredPrompt, isIos]);

  /**
   * Triggers push notifications permission requests
   */
  const requestNotificationsPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      logger.info("system", `Push notification permission status: ${permission}`);
      trackAnalyticsEvent("pwa_notification_permission", { outcome: permission });
      
      if (permission === "granted" && "serviceWorker" in navigator) {
        // Option to display standard verification push notification
        const reg = await navigator.serviceWorker.ready;
        reg.showNotification("AutoGlow Observability Active", {
          body: "Smart notifications have been linked to your detachment portal successfully.",
          icon: "/next.svg",
          badge: "/next.svg"
        });
      }
      
      return permission === "granted";
    } catch (e) {
      console.warn("Notification request permission failed:", e);
      return false;
    }
  }, []);

  return {
    isInstallable,
    isStandalone,
    isOnline,
    isIos,
    showIosTip,
    setShowIosTip,
    triggerInstallPrompt,
    requestNotificationsPermission
  };
}

export default usePwa;
