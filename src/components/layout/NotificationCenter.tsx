"use client";

import React, { useRef, useEffect } from "react";
import { useNotifications } from "@/hooks/useNotifications";
import { GlassCard } from "../shared/GlassCard";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bell, 
  Trash2, 
  CheckCheck, 
  X, 
  Loader2 
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const { notifications, unreadCount, loading, markAllAsRead, deleteAlert } = useNotifications();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleMarkAllRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await markAllAsRead();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteAlert(id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="absolute right-0 top-12 mt-3 w-80 sm:w-96 z-50 origin-top-right">
          {/* Glassmorphic Dropdown Panel */}
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, scale: 0.95, y: -15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -15 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
          >
            <GlassCard
              interactive={false}
              glowColor="purple"
              className="border border-white/10 bg-black/90 p-5 shadow-glass-glow shadow-[0_0_25px_rgba(255,0,122,0.1)] text-left flex flex-col space-y-4"
            >
              {/* Header Panel */}
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Bell className="w-4 h-4 text-neon-cyan" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-neon-pink animate-pulse" />
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    Notifications Center
                  </h3>
                </div>

                <div className="flex items-center gap-2.5">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[9px] font-black uppercase text-neon-cyan hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                      title="Mark all as read"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    className="p-1 rounded bg-white/[0.02] border border-white/[0.04] text-gray-500 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Notification Items List */}
              <div className="max-h-72 overflow-y-auto space-y-3 pr-1 py-1 flex flex-col">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-10 gap-2">
                    <Loader2 className="w-5 h-5 text-neon-cyan animate-spin" />
                    <span className="text-[9px] text-gray-500 font-light">Syncing alerts...</span>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-white/[0.01] border border-white/[0.04] flex items-center justify-center text-gray-600">
                      <Bell className="w-4.5 h-4.5" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-white">All caught up!</p>
                      <p className="text-[9px] text-gray-500 font-light">You have no active notification logs.</p>
                    </div>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {notifications.map((notif) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className={cn(
                          "p-3 rounded-xl border transition-all duration-300 flex items-start gap-3 relative group",
                          notif.read
                            ? "bg-white/[0.01] border-white/[0.03] opacity-60"
                            : "bg-[#060608]/80 border-white/[0.06] shadow-sm shadow-cyan-500/5 hover:border-neon-cyan/20"
                        )}
                      >
                        {/* Glow indicator for unread alerts */}
                        {!notif.read && (
                          <span className="absolute left-1.5 top-3.5 w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-[0_0_8px_#00f0ff]" />
                        )}

                        <div className="flex-1 space-y-1.5 pl-1.5 text-left">
                          <div className="flex items-start justify-between gap-3">
                            <span className={cn(
                              "text-[10px] font-bold tracking-wide leading-none",
                              notif.read ? "text-gray-400" : "text-white group-hover:text-neon-cyan transition-colors"
                            )}>
                              {notif.title}
                            </span>
                            <span className="text-[8px] font-mono text-gray-600 font-medium">
                              {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                            </span>
                          </div>
                          
                          <p className="text-[9.5px] text-gray-400 font-light leading-normal pr-4">
                            {notif.message}
                          </p>
                        </div>

                        {/* Individual Delete Alert */}
                        <button
                          onClick={(e) => handleDelete(e, notif.id)}
                          className="p-1 rounded bg-white/[0.01] hover:bg-white/[0.05] border border-white/[0.03] hover:border-rose-500/20 text-gray-600 hover:text-rose-400 transition-all opacity-0 group-hover:opacity-100 cursor-pointer self-center"
                          title="Delete notification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

              {/* Footer Billing Note */}
              <div className="border-t border-white/[0.06] pt-2.5 text-center">
                <span className="text-[7.5px] font-mono text-gray-600 font-bold uppercase tracking-wider">
                  AutoGlow Cluster Network • Safe Payments verified
                </span>
              </div>
            </GlassCard>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default NotificationCenter;
