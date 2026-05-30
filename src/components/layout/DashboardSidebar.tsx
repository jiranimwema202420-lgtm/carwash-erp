"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  Car, 
  CalendarCheck, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles,
  Zap,
  ShieldAlert,
  ClipboardList,
  User,
  Activity,
  CreditCard,
  Layers
} from "lucide-react";
import { useStore } from "@/store/useStore";
import { useRole } from "@/hooks/useRole";
import { cn } from "@/lib/utils";

export function DashboardSidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen, toggleSidebar } = useStore();
  const { role } = useRole();

  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const rawItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      description: "Overview & Analytics"
    },
    {
      name: "Admin Console",
      href: "/dashboard/admin",
      icon: ShieldAlert,
      description: "Admin & logs console",
      roles: ["super_admin", "admin"]
    },
    {
      name: "AI Insights",
      href: "/dashboard/admin/insights",
      icon: Sparkles,
      description: "AI demand & forecasts",
      roles: ["super_admin", "admin"]
    },
    {
      name: "Observability",
      href: "/dashboard/admin/monitoring",
      icon: Activity,
      description: "Logs & telemetry",
      roles: ["super_admin", "admin"]
    },
    {
      name: "Payment Audit",
      href: "/dashboard/admin/payments",
      icon: CreditCard,
      description: "Reconciliation & DLQ",
      roles: ["super_admin", "admin"]
    },
    {
      name: "Billing & Plans",
      href: "/dashboard/admin/billing",
      icon: Layers,
      description: "Quota & scale plan",
      roles: ["super_admin", "admin"]
    },
    {
      name: "Technician Portal",
      href: "/dashboard/staff",
      icon: ClipboardList,
      description: "Checks & checklists",
      roles: ["super_admin", "admin", "staff"]
    },
    {
      name: "Customer Portal",
      href: "/dashboard/customer",
      icon: User,
      description: "Tickets & receipts",
      roles: ["super_admin", "admin", "customer"]
    },
    {
      name: "Services Queue",
      href: "/dashboard/bookings",
      icon: CalendarCheck,
      description: "Appointments queue",
      roles: ["super_admin", "admin", "staff"]
    },
    {
      name: "Service Menu",
      href: "/dashboard/services",
      icon: Car,
      description: "Catalog & packages",
      roles: ["super_admin", "admin", "customer"]
    },
    {
      name: "Preferences",
      href: "/dashboard/settings",
      icon: Settings,
      description: "App configurations",
      roles: ["super_admin", "admin", "customer"]
    }
  ];

  const { profile } = useRole();
  const needsOnboarding = (role === "admin" || role === "staff") && !profile?.tenantId;

  // Filter navigation items matching active user role dynamically
  const navigationItems = rawItems.filter((item) => {
    const hasRoleMatch = !item.roles || (role && item.roles.includes(role));
    if (needsOnboarding && item.href !== "/dashboard" && item.href !== "/dashboard/settings") {
      return false; // Lock out other screens until onboarding complete
    }
    return hasRoleMatch;
  });

  return (
    <motion.aside
      animate={{ 
        width: isMobile ? 280 : (sidebarOpen ? 280 : 80),
        x: isMobile ? (sidebarOpen ? 0 : -280) : 0
      }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className={cn(
        "glass-panel fixed top-0 bottom-0 z-30 flex flex-col border-r border-white/5",
        "h-screen select-none overflow-hidden left-0"
      )}
    >
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-5 border-b border-white/[0.04]">
        <Link 
          href="/dashboard" 
          onClick={() => {
            if (isMobile) setSidebarOpen(false);
          }}
          className="flex items-center gap-3 overflow-hidden"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shrink-0 shadow-glass-glow shadow-[0_0_15px_rgba(0,240,255,0.25)]">
            <Sparkles className="w-5 h-5 text-black stroke-[2.5]" />
          </div>
          {(sidebarOpen || isMobile) && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col text-left"
            >
              <span className="font-extrabold text-sm tracking-wider uppercase bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent leading-none">
                AutoGlow
              </span>
              <span className="text-[10px] text-neon-cyan font-bold tracking-widest uppercase mt-1">
                Services
              </span>
            </motion.div>
          )}
        </Link>

        {(sidebarOpen && !isMobile) && (
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-lg bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto overflow-x-hidden">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                if (isMobile) setSidebarOpen(false);
              }}
              className={cn(
                "group relative flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-300",
                isActive
                  ? "bg-white/[0.03] text-neon-cyan border border-white/[0.08]"
                  : "text-gray-400 hover:text-white hover:bg-white/[0.01] border border-transparent"
              )}
            >
              <div
                className={cn(
                  "p-2 rounded-lg transition-all duration-300",
                  isActive
                    ? "bg-neon-cyan/10 text-neon-cyan"
                    : "bg-transparent text-gray-400 group-hover:text-white group-hover:bg-white/[0.03]"
                )}
              >
                <Icon className="w-5 h-5" />
              </div>

              {(sidebarOpen || isMobile) && (
                <div className="flex flex-col text-left">
                  <span className="text-sm font-semibold tracking-wide">
                    {item.name}
                  </span>
                  <span className="text-[10px] text-gray-500 font-light group-hover:text-gray-400 transition-colors">
                    {item.description}
                  </span>
                </div>
              )}

              {/* Active Indicator Left Bar */}
              {isActive && (
                <motion.div
                  layoutId="active-nav-bar"
                  className="absolute left-0 top-3 bottom-3 w-1 bg-gradient-to-b from-neon-cyan to-neon-purple rounded-r"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}

              {/* Collapsed Hover Tooltip */}
              {(!sidebarOpen && !isMobile) && (
                <div className="absolute left-20 ml-2 px-3 py-1.5 rounded-lg bg-black border border-white/10 text-xs font-semibold text-white whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 z-50">
                  {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Toggle or Status */}
      <div className="p-4 border-t border-white/[0.04] flex items-center justify-between">
        {needsOnboarding ? (
          (!sidebarOpen && !isMobile) ? (
            <Link
              href="/onboarding"
              title="Setup Business Onboarding"
              className="w-full py-2 flex items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 hover:text-white transition-all cursor-pointer animate-pulse"
            >
              <Sparkles className="w-5 h-5" />
            </Link>
          ) : (
            <Link
              href="/onboarding"
              className="w-full py-2.5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-rose-600/20 hover:from-amber-500/30 hover:to-rose-600/30 border border-amber-500/30 text-amber-400 hover:text-white transition-all text-[9px] font-black uppercase tracking-wider cursor-pointer animate-pulse"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Setup Onboarding
            </Link>
          )
        ) : (
          (!sidebarOpen && !isMobile) ? (
            <button
              onClick={toggleSidebar}
              className="w-full py-2 flex items-center justify-center rounded-lg bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-full glass-card p-3 flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.01]">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 animate-pulse shrink-0">
                <Zap className="w-4 h-4 fill-emerald-400/20" />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-extrabold">
                  Live Server
                </span>
                <span className="text-[9px] text-gray-500 font-medium">
                  Sandbox Mode v15.5
                </span>
              </div>
            </div>
          )
        )}
      </div>
    </motion.aside>
  );
}

export default DashboardSidebar;
