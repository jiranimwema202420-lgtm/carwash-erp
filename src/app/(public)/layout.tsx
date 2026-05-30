"use client";

import React from "react";
import { PublicNavbar } from "@/components/public/Navbar";
import { PublicFooter } from "@/components/public/Footer";

export default function PublicGroupLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-bg-dark text-gray-100">
      {/* Premium Public Navigation Header */}
      <PublicNavbar />

      {/* Main Public Route Viewports */}
      <main className="flex-1 w-full pt-20">
        {children}
      </main>

      {/* Premium Public Footer */}
      <PublicFooter />
    </div>
  );
}
