"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRole } from "@/hooks/useRole";
import { 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  Award,
  Plus,
  Car,
  User,
  Calendar,
  Layers,
  Sparkles,
  Trash2
} from "lucide-react";
import { useStore, Booking } from "@/store/useStore";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StatsCard } from "@/components/shared/StatsCard";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { EmptyState } from "@/components/shared/EmptyState";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function DashboardOverview() {
  const { bookings, services, addBooking, updateBookingStatus, deleteBooking, searchQuery } = useStore();
  const { role, isAdmin, isStaff } = useRole();
  
  // Quick Booking Form States
  const [customerName, setCustomerName] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [serviceType, setServiceType] = useState(services[0]?.name || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute live analytics from Zustand store
  const totalEarnings = bookings
    .filter((b) => b.status === "completed" || b.status === "in-progress")
    .reduce((sum, b) => sum + b.price, 0);

  const activeQueue = bookings.filter((b) => b.status === "pending" || b.status === "in-progress").length;
  const completedJobs = bookings.filter((b) => b.status === "completed").length;
  const averagePrice = bookings.length > 0 
    ? Math.round(bookings.reduce((sum, b) => sum + b.price, 0) / bookings.length) 
    : 0;

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !vehicleModel || !date || !time) return;

    setIsSubmitting(true);
    
    // Simulate premium API call
    setTimeout(() => {
      const selectedService = services.find((s) => s.name === serviceType);
      const price = selectedService ? selectedService.price : 99;

      addBooking({
        customerName,
        vehicleModel,
        serviceType,
        date,
        time,
        price
      });

      // Reset form
      setCustomerName("");
      setVehicleModel("");
      setDate("");
      setTime("");
      setIsSubmitting(false);
    }, 800);
  };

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
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeStyles[status]}`}>
        {statusLabels[status]}
      </span>
    );
  };

  return (
    <div className="space-y-10">
      {/* Top Banner section */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <SectionHeading
            badge="Overview Hub"
            title="AutoGlow Detailing Dashboard"
            subtitle="Real-time analytics and client appointments control center."
            className="mb-0"
          />
          <div className="shrink-0 flex items-center gap-3 flex-wrap">
            {isAdmin && (
              <Link href="/dashboard/admin">
                <GradientButton variant="purple" className="h-9.5 px-4 text-[10px] font-bold cursor-pointer">
                  Admin Console
                </GradientButton>
              </Link>
            )}
            {isStaff && (
              <Link href="/dashboard/staff">
                <GradientButton variant="cyan" className="h-9.5 px-4 text-[10px] font-bold cursor-pointer">
                  Technician Portal
                </GradientButton>
              </Link>
            )}
            {!isAdmin && !isStaff && role && (
              <Link href="/dashboard/customer">
                <GradientButton variant="cyan" className="h-9.5 px-4 text-[10px] font-bold cursor-pointer">
                  My Entry Passes
                </GradientButton>
              </Link>
            )}
            <span className="text-xs text-gray-500 font-semibold bg-white/[0.02] border border-white/[0.04] px-4 py-2 rounded-xl">
              TODAY: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          </div>
        </div>
      </AnimatedContainer>

      {/* Analytics Stats Grid */}
      <AnimatedContainer type="scale" delay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Revenue (Active/Completed)"
          value={formatCurrency(totalEarnings)}
          icon={<DollarSign className="w-5 h-5" />}
          trend={{ value: 12.4, isPositive: true }}
          glowColor="cyan"
          description="Sum of active detailing & completed washes"
        />
        <StatsCard
          title="Detailing Queue"
          value={activeQueue}
          icon={<Clock className="w-5 h-5" />}
          trend={{ value: 8.2, isPositive: true }}
          description="Active appointments currently outstanding"
        />
        <StatsCard
          title="Completed Details"
          value={completedJobs}
          icon={<CheckCircle2 className="w-5 h-5" />}
          trend={{ value: 4.6, isPositive: true }}
          description="Wash details processed successfully"
        />
        <StatsCard
          title="Average Ticket Size"
          value={formatCurrency(averagePrice)}
          icon={<Award className="w-5 h-5" />}
          trend={{ value: 2.1, isPositive: false }}
          glowColor="purple"
          description="Average customer ticket value"
        />
      </AnimatedContainer>

      {/* Core Grid: Bookings List + Quick Booking Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Active Bookings Queue */}
        <AnimatedContainer type="slide-up" delay={0.15} className="lg:col-span-2 space-y-6">
          <GlassCard interactive={false} className="h-full border border-white/[0.04] bg-white/[0.01]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col">
                <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-neon-cyan" />
                  Active Detailing Queue
                </h3>
                <p className="text-xs text-gray-500 font-light mt-0.5">
                  Click status pill to transition appointment progression.
                </p>
              </div>
              <span className="text-[10px] text-neon-cyan font-bold tracking-wider uppercase border border-neon-cyan/20 bg-neon-cyan/5 px-2.5 py-1 rounded-full">
                {bookings.length} Total Appointments
              </span>
            </div>

            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
              {bookings
                .filter((booking) => {
                  if (!searchQuery) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    booking.customerName.toLowerCase().includes(query) ||
                    booking.vehicleModel.toLowerCase().includes(query) ||
                    booking.serviceType.toLowerCase().includes(query)
                  );
                })
                .map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-gray-400 group-hover:text-neon-cyan group-hover:border-neon-cyan/20 transition-all duration-300">
                      <Car className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <h4 className="text-sm font-bold text-white tracking-wide">
                        {booking.vehicleModel}
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 font-light mt-1">
                        <span className="flex items-center gap-1 font-semibold text-gray-400">
                          <User className="w-3.5 h-3.5" />
                          {booking.customerName}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5" />
                          {booking.serviceType}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-600 font-medium mt-1">
                        Scheduled: {formatDate(booking.date)} at {booking.time}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-2 shrink-0 border-t sm:border-t-0 border-white/[0.04] pt-2 sm:pt-0">
                    <span className="text-base font-extrabold text-white font-mono">
                      {formatCurrency(booking.price)}
                    </span>
                    
                    {/* Status Changer & Delete Button */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          const nextStatus: Record<Booking["status"], Booking["status"]> = {
                            pending: "in-progress",
                            "in-progress": "completed",
                            completed: "pending",
                            cancelled: "pending"
                          };
                          updateBookingStatus(booking.id, nextStatus[booking.id.startsWith("b") ? booking.status : "pending"]);
                        }}
                        className="cursor-pointer focus:outline-none transition-transform active:scale-95"
                        title="Click to advance status"
                      >
                        {getStatusBadge(booking.status)}
                      </button>

                      <button
                        onClick={() => deleteBooking(booking.id)}
                        className="p-1.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all cursor-pointer"
                        title="Delete ticket"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {bookings.length === 0 && (
                <EmptyState 
                  title="No active bookings"
                  description="Add an appointment to populate the queue."
                  icon={<Car className="w-6 h-6 text-gray-500 stroke-[1.5]" />}
                  className="py-10 border border-dashed border-white/5 bg-white/[0.005]"
                />
              )}
            </div>
          </GlassCard>
        </AnimatedContainer>

        {/* Right 1 Col: Quick Detailing Booking Form */}
        <AnimatedContainer type="slide-up" delay={0.2} className="space-y-6">
          <GlassCard glowColor="purple" interactive={false} className="border border-white/[0.04] bg-white/[0.01]">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <Plus className="w-5 h-5 text-neon-purple" />
                Quick Appointment
              </h3>
              <p className="text-xs text-gray-500 font-light mt-0.5">
                Book a detailing session instantly.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Customer Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Customer Name</label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.02] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                  />
                </div>
              </div>

              {/* Vehicle Model */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Vehicle Model</label>
                <div className="relative flex items-center">
                  <Car className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="Tesla Model S Plaid"
                    className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.02] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                  />
                </div>
              </div>

              {/* Service Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400">Detailing Package</label>
                <div className="relative flex items-center">
                  <Layers className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                  <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.02] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white focus:outline-none transition-all duration-300 appearance-none cursor-pointer"
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.name} className="bg-black text-white">
                        {service.name} ({formatCurrency(service.price)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Date</label>
                  <div className="relative flex items-center">
                    <Calendar className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 pl-9 pr-4 rounded-xl bg-white/[0.02] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white focus:outline-none transition-all duration-300 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400">Time</label>
                  <input
                    type="text"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="02:30 PM"
                    className="w-full h-11 px-4 rounded-xl bg-white/[0.02] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                  />
                </div>
              </div>

              <GradientButton
                type="submit"
                variant="purple"
                className="w-full mt-4 h-11 cursor-pointer font-bold text-xs"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Generating Ticket..." : "Book Detailing Ticket"}
              </GradientButton>
            </form>
          </GlassCard>
        </AnimatedContainer>

      </div>
    </div>
  );
}
