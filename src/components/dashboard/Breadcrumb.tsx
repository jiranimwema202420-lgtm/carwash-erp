"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { motion } from "framer-motion";

const PATH_MAP: Record<string, string> = {
  dashboard: "Dashboard Hub",
  admin: "Administrative Console",
  staff: "Technician Portal",
  customer: "Customer Portal",
  bookings: "Services Queue",
  services: "Service Menu",
  settings: "Preferences",
};

export function Breadcrumb() {
  const pathname = usePathname();
  if (!pathname) return null;

  const pathSegments = pathname.split("/").filter(Boolean);

  return (
    <nav className="flex items-center gap-1.5 md:gap-2.5 text-[11px] md:text-xs font-semibold text-gray-500 select-none">
      {/* Root Home Button */}
      <Link
        href="/dashboard"
        className="flex items-center gap-1 text-gray-500 hover:text-neon-cyan hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.4)] transition-all duration-300 group"
      >
        <Home className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline">Home</span>
      </Link>

      {pathSegments.map((segment, index) => {
        const isLast = index === pathSegments.length - 1;
        const segmentPath = `/${pathSegments.slice(0, index + 1).join("/")}`;
        const segmentTitle = PATH_MAP[segment] || segment.replace(/-/g, " ");

        return (
          <React.Fragment key={segmentPath}>
            {/* Divider */}
            <ChevronRight className="w-3.5 h-3.5 text-gray-600 shrink-0" />

            {isLast ? (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-white font-bold tracking-wide drop-shadow-[0_0_8px_rgba(255,255,255,0.1)] truncate max-w-[120px] sm:max-w-none"
              >
                {segmentTitle}
              </motion.span>
            ) : (
              <Link
                href={segmentPath}
                className="text-gray-400 hover:text-neon-cyan transition-colors truncate max-w-[100px] sm:max-w-none"
              >
                {segmentTitle}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;
