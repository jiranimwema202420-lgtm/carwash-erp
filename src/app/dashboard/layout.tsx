"use client";

import React from "react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { TopNavbar } from "@/components/layout/TopNavbar";
import { useStore } from "@/store/useStore";
import { motion } from "framer-motion";

export default function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const { sidebarOpen, setSidebarOpen, fetchServices, fetchBookings } = useStore();
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    fetchServices();
    fetchBookings();
  }, [fetchServices, fetchBookings]);

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="flex min-h-screen bg-bg-dark relative overflow-x-hidden">
      {/* Mobile Drawer frosted glass overlay backdrop */}
      {isMobile && sidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden cursor-pointer"
        />
      )}

      {/* Premium Sidebar Component */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <motion.div
        animate={{ 
          paddingLeft: isMobile ? "0px" : sidebarOpen ? "280px" : "80px" 
        }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="flex-1 flex flex-col min-w-0 min-h-screen"
      >
        {/* Top Navigation Component */}
        <TopNavbar />

        {/* Dynamic Sub-Page Viewport */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </motion.div>
    </div>
  );
}
