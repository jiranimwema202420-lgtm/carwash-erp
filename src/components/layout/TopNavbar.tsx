"use client";

import React, { useState } from "react";
import { 
  Search, 
  Bell, 
  Menu,
  Moon,
  Sparkles
} from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { useStore } from "@/store/useStore";
import { useAuth } from "@/hooks/useAuth";
import { Breadcrumb } from "../dashboard/Breadcrumb";
import { NotificationCenter } from "./NotificationCenter";
import { useNotifications } from "@/hooks/useNotifications";

export function TopNavbar() {
  const { theme, toggleTheme } = useTheme();
  const { sidebarOpen, setSidebarOpen, searchQuery, setSearchQuery } = useStore();
  const { profile } = useAuth();
  
  const { unreadCount } = useNotifications();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Generate initials
  const initials = profile?.displayName
    ? profile.displayName
        .split(" ")
        .map((name) => name[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "GU";

  // Formatted role display
  const userRoleText = profile?.role
    ? profile.role.replace(/_/g, " ").toUpperCase()
    : "CUSTOMER";

  return (
    <header className="glass-panel sticky top-0 z-20 h-20 w-full flex items-center justify-between px-6 border-b border-b-white/5 select-none">
      {/* Dynamic Breadcrumbs & Collapsed Hamburger Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white hover:bg-white/[0.06] md:hidden transition-all cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col text-left">
          <Breadcrumb />
        </div>
      </div>

      {/* Global Quick Search */}
      <div className="hidden md:flex items-center max-w-sm w-64 relative group">
        <Search className="w-4 h-4 text-gray-500 group-focus-within:text-neon-cyan absolute left-3.5 transition-colors duration-300 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Quick search..."
          className="w-full h-9 pl-10 pr-12 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] group-focus-within:bg-black/50 border border-white/[0.04] group-focus-within:border-neon-cyan/50 text-[11px] text-white placeholder-gray-600 focus:outline-none transition-all duration-300 shadow-inner"
        />
        <kbd className="absolute right-3 px-1.5 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[8px] font-bold text-gray-600 group-focus-within:border-neon-cyan group-focus-within:text-neon-cyan transition-all">
          ⌘K
        </kbd>
      </div>

      {/* Control Actions / User Profile */}
      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] text-gray-400 hover:text-white hover:border-white/[0.12] transition-all cursor-pointer group"
          title={theme === "dark" ? "Switch to Deep Space Aurora" : "Switch to Glassmorphism Dark"}
        >
          {theme === "dark" ? (
            <Moon className="w-4 h-4 group-hover:rotate-[15deg] transition-transform duration-300" />
          ) : (
            <Sparkles className="w-4 h-4 text-neon-purple animate-pulse" />
          )}
        </button>

        {/* Notifications Icon with active glow badge */}
        <div className="relative">
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] text-gray-400 hover:text-white hover:border-white/[0.12] relative transition-all cursor-pointer group"
          >
            <Bell className="w-4 h-4 group-hover:animate-bounce" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-neon-pink shadow-glass-glow shadow-[0_0_8px_#ff007a] animate-pulse" />
            )}
          </button>
          <NotificationCenter isOpen={isNotificationsOpen} onClose={() => setIsNotificationsOpen(false)} />
        </div>

        <div className="h-6 w-px bg-white/[0.08]" />

        {/* Active Authenticated User Profile */}
        <div className="flex items-center gap-3 pl-1">
          <div className="relative cursor-pointer group">
            {/* Glossy Profile Border Glow */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-neon-cyan to-neon-purple -z-10 blur-[3px] opacity-40 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="w-9 h-9 rounded-xl bg-black border border-white/10 flex items-center justify-center font-bold text-[11px] text-white">
              {initials}
            </div>
          </div>
          
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold text-white tracking-wide leading-none mb-1 truncate max-w-[100px]">
              {profile?.displayName || "Guest Profile"}
            </span>
            <span className="text-[8px] font-extrabold tracking-widest text-neon-cyan uppercase">
              {userRoleText}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopNavbar;
