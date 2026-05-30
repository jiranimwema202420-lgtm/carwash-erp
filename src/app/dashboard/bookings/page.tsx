"use client";

import React, { useState } from "react";
import { useStore, Booking } from "@/store/useStore";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Calendar, User, Clock, ShieldAlert, Trash2 } from "lucide-react";

export default function BookingsQueuePage() {
  const { bookings, updateBookingStatus, deleteBooking, searchQuery } = useStore();
  const [filter, setFilter] = useState<"all" | Booking["status"]>("all");

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter = filter === "all" || b.status === filter;
    if (!matchesFilter) return false;

    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      b.customerName.toLowerCase().includes(query) ||
      b.vehicleModel.toLowerCase().includes(query) ||
      b.serviceType.toLowerCase().includes(query)
    );
  });

  const getStatusBadge = (status: Booking["status"]) => {
    const badgeStyles = {
      pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      "in-progress": "bg-cyan-500/10 text-neon-cyan border-cyan-500/20 animate-pulse",
      completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      cancelled: "bg-rose-500/10 text-rose-400 border-rose-500/20"
    };

    const statusLabels = {
      pending: "Scheduled",
      "in-progress": "In Progress",
      completed: "Completed",
      cancelled: "Cancelled"
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${badgeStyles[status]}`}>
        {statusLabels[status]}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Detailing Agenda"
          title="Detailing Services Queue"
          subtitle="Manage active garage detailing timelines, update booking states, and track automotive care progress."
        />
      </AnimatedContainer>

      {/* Tabs Filters */}
      <AnimatedContainer type="fade" delay={0.1}>
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white/[0.01] border border-white/[0.04] max-w-lg">
          {(["all", "pending", "in-progress", "completed"] as const).map((tab) => {
            const label = {
              all: "All Detailing",
              pending: "Scheduled",
              "in-progress": "In Progress",
              completed: "Completed"
            };

            const count = tab === "all" 
              ? bookings.length 
              : bookings.filter((b) => b.status === tab).length;

            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  filter === tab
                    ? "bg-white/[0.05] text-neon-cyan border border-white/[0.08]"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {label[tab]} ({count})
              </button>
            );
          })}
        </div>
      </AnimatedContainer>

      {/* Timeline List */}
      <AnimatedContainer type="slide-up" delay={0.15}>
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <GlassCard
              key={booking.id}
              interactive={false}
              className="border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.02]"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                
                {/* Car Details */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-bold text-white tracking-wide">
                      {booking.vehicleModel}
                    </h3>
                    {getStatusBadge(booking.status)}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs text-gray-500 font-light">
                    <span className="flex items-center gap-2 text-gray-400 font-medium">
                      <User className="w-4 h-4 text-neon-cyan" />
                      Client: {booking.customerName}
                    </span>
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Date: {formatDate(booking.date)}
                    </span>
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Time slot: {booking.time}
                    </span>
                    <span className="flex items-center gap-2 text-neon-purple font-semibold">
                      <ShieldAlert className="w-4 h-4" />
                      Service: {booking.serviceType}
                    </span>
                  </div>
                </div>

                {/* Pricing & Control transitions */}
                <div className="flex flex-row md:flex-col md:items-end justify-between items-center gap-4 border-t md:border-t-0 border-white/[0.04] pt-4 md:pt-0">
                  <div className="flex flex-col md:items-end">
                    <span className="text-xs text-gray-500 font-semibold uppercase">Pricing Ticket</span>
                    <span className="text-2xl font-extrabold text-white font-mono mt-0.5">
                      {formatCurrency(booking.price)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {booking.status === "pending" && (
                      <button
                        onClick={() => updateBookingStatus(booking.id, "in-progress")}
                        className="px-4 py-2 text-xs font-extrabold bg-cyan-500/10 text-neon-cyan border border-cyan-500/20 rounded-xl hover:bg-cyan-500/20 transition-all cursor-pointer"
                      >
                        Start Detail Session
                      </button>
                    )}
                    {booking.status === "in-progress" && (
                      <button
                        onClick={() => updateBookingStatus(booking.id, "completed")}
                        className="px-4 py-2 text-xs font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl hover:bg-emerald-500/20 transition-all cursor-pointer"
                      >
                        Mark Complete
                      </button>
                    )}
                    {booking.status === "completed" && (
                      <span className="text-xs text-emerald-500 font-bold bg-emerald-500/5 border border-emerald-500/10 px-3 py-1.5 rounded-xl">
                        Receipt Generated
                      </span>
                    )}

                    <button
                      onClick={() => deleteBooking(booking.id)}
                      className="p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all cursor-pointer"
                      title="Cancel/Delete Ticket"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            </GlassCard>
          ))}

          {filteredBookings.length === 0 && (
            <EmptyState 
              title="No Appointments"
              description="There are no appointments matching this status category in the queue."
              icon={<Calendar className="w-6 h-6 text-gray-500 stroke-[1.5]" />}
              className="py-16 border border-dashed border-white/5 bg-white/[0.005]"
            />
          )}
        </div>
      </AnimatedContainer>
    </div>
  );
}
