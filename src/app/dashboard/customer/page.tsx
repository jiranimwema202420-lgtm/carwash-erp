"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { EmptyState } from "@/components/shared/EmptyState";
import { useAuth } from "@/hooks/useAuth";
import { useTickets } from "@/hooks/useTickets";
import { QrTicketCard } from "@/components/dashboard/QrTicketCard";
import { DashboardTable } from "@/components/dashboard/DashboardTable";
import { queryDocsByConstraint, getAllDocsFromCol } from "@/lib/firebase/firestore";
import { Booking, Payment, Service, Ticket } from "@/types/models";
import { where } from "firebase/firestore";
import { cn } from "@/lib/utils";
import { 
  Car, 
  CreditCard, 
  CalendarDays, 
  Bell,
  Loader2
} from "lucide-react";

interface CustomerNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}

interface InvoiceRow {
  id: string;
  service: string;
  amount: number;
  txnId: string;
  date: string;
  status: "success" | "pending";
}

export default function CustomerDashboardPage() {
  const { profile, user } = useAuth();
  const { tickets, loading: ticketsLoading, cancelTicket, refreshTickets } = useTickets();
  
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [services, setServices] = useState<Record<string, string>>({});
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  
  const [notifications, setNotifications] = useState<CustomerNotification[]>([
    { id: "n1", title: "M-Pesa STK push success", message: "Transaction of KES approved for your AutoGlow session.", time: "10 mins ago", read: false },
    { id: "n2", title: "Service scheduled", message: "Your smart gate QR ticket is ready in your portal.", time: "1 hour ago", read: true }
  ]);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Fetch real bookings, payments and packages
  const fetchCustomerDetails = useCallback(async () => {
    if (!user?.uid) return;
    setLoadingDetails(true);
    try {
      // 1. Query real Bookings
      const fetchedBookings = await queryDocsByConstraint<Booking>("bookings", where("userId", "==", user.uid));
      const filteredBookings = fetchedBookings.filter((b) => b.userId === user.uid);
      filteredBookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(filteredBookings);

      // 2. Query payments
      const fetchedPayments = await queryDocsByConstraint<Payment>("payments", where("userId", "==", user.uid));
      const filteredPayments = fetchedPayments.filter((p) => p.userId === user.uid);
      setPayments(filteredPayments);

      // 3. Resolve service details
      const allServices = await getAllDocsFromCol<Service>("services");
      const serviceMap: Record<string, string> = {};
      allServices.forEach((s) => {
        serviceMap[s.id] = s.name;
      });
      setServices(serviceMap);
    } catch (err) {
      console.error("Failed to load customer details:", err);
    } finally {
      setLoadingDetails(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCustomerDetails();
  }, [user, fetchCustomerDetails]);

  // Handle selected ticket sync
  useEffect(() => {
    if (tickets.length > 0) {
      const activeTicket = tickets.find((t) => t.status === "active") || tickets[0];
      setSelectedTicket(activeTicket);
    } else {
      setSelectedTicket(null);
    }
  }, [tickets]);

  const handleCancel = async (ticketId: string, bookingId: string) => {
    if (window.confirm("Are you sure you want to cancel this booking and void your QR pass?")) {
      const ok = await cancelTicket(ticketId, bookingId);
      if (ok) {
        await fetchCustomerDetails();
        await refreshTickets();
      }
    }
  };

  const selectedBooking = selectedTicket
    ? bookings.find((b) => b.id === selectedTicket.bookingId)
    : null;

  const invoiceRows: InvoiceRow[] = payments.map((p) => {
    const linkedBooking = bookings.find((b) => b.id === p.bookingId);
    const serviceName = linkedBooking && linkedBooking.serviceId
      ? linkedBooking.serviceId.split(",").map((id) => services[id] || id).join(" + ")
      : "Washing & Detailing Service";
    return {
      id: p.id,
      service: serviceName || "Washing & Detailing Service",
      amount: p.amount,
      txnId: p.transactionId,
      date: new Date(p.createdAt).toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' }),
      status: p.status === "success" ? "success" : "pending"
    };
  });

  const invoiceColumns = [
    { header: "Receipt ID", accessor: (row: InvoiceRow) => <span className="font-mono text-[10px] text-gray-500 font-bold">{row.txnId}</span> },
    { header: "Purchased Package", accessor: "service" as keyof InvoiceRow },
    { header: "Paid Date", accessor: "date" as keyof InvoiceRow },
    { header: "Amount Paid", accessor: (row: InvoiceRow) => <span className="font-mono font-extrabold text-white">KES {row.amount.toLocaleString()}</span> },
    {
      header: "Status",
      accessor: (row: InvoiceRow) => (
        <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase border bg-emerald-500/5 text-emerald-400 border-emerald-500/10 shadow-[0_0_8px_rgba(16,185,129,0.05)]">
          {row.status}
        </span>
      )
    }
  ];

  const pageLoading = ticketsLoading || loadingDetails;

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin", "staff", "customer"]}>
      <div className="space-y-8 max-w-5xl select-none text-left">
        
        {/* Page Header */}
        <AnimatedContainer type="slide-up" delay={0.05}>
          <SectionHeading
            badge="Customer Portal"
            title={`Welcome Back, ${profile?.displayName || "Guest"}`}
            subtitle="Coordinate your scheduled detailing sessions, scan entry QR passes, and download M-Pesa receipts."
          />
        </AnimatedContainer>

        {pageLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
            <p className="text-xs text-gray-500 font-light">Loading ticketing passes & payments...</p>
          </div>
        ) : (
          /* Core Layout Split: Active Tickets List + Glowing Card */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Tickets Grid */}
            <AnimatedContainer type="slide-up" delay={0.12} className="md:col-span-7 space-y-6">
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-4">
                <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5 border-b border-white/[0.04] pb-3">
                  <Car className="w-4.5 h-4.5 text-neon-cyan" />
                  Active Detailing Passes
                </h3>

                <div className="space-y-3">
                  {tickets.map((t) => {
                    const b = bookings.find((booking) => booking.id === t.bookingId);
                    const sName = b && b.serviceId
                      ? b.serviceId.split(",").map((id) => services[id] || id).join(" + ")
                      : "Washing & Detailing Pass";
                    
                    return (
                      <div 
                        key={t.id} 
                        onClick={() => setSelectedTicket(t)}
                        className={cn(
                          "p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between gap-4 cursor-pointer",
                          selectedTicket?.id === t.id 
                            ? "border-neon-cyan/30 bg-white/[0.03] shadow-inner"
                            : "border-white/[0.04] bg-black/40 hover:bg-white/[0.01]"
                        )}
                      >
                        <div className="space-y-1.5 text-left">
                          <h4 className="text-xs font-bold text-white leading-none">{sName}</h4>
                          <div className="flex items-center gap-3 text-[10px] text-gray-500 font-medium">
                            <span className="flex items-center gap-1 font-mono uppercase">
                              <CalendarDays className="w-3.5 h-3.5" />
                              {b?.date || "No date"}
                            </span>
                            <span>•</span>
                            <span>{b?.timeSlot || "No time"}</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-end">
                          <span className="text-xs font-extrabold text-white font-mono">KES {b?.totalAmount.toLocaleString() || 0}</span>
                          <span className={cn(
                            "text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md mt-1.5 border",
                            t.status === "active"
                              ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10 shadow-[0_0_8px_rgba(16,185,129,0.05)]"
                              : t.status === "used"
                              ? "bg-purple-500/5 text-purple-400 border-purple-500/15"
                              : "bg-rose-500/5 text-rose-400 border-rose-500/15"
                          )}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {tickets.length === 0 && (
                    <EmptyState 
                      title="No Detailing Passes"
                      description="You have no active ticketing passes scheduled in your account."
                      icon={<Car className="w-5 h-5 text-gray-500" />}
                      className="py-8 border border-dashed border-white/5 bg-white/[0.005]"
                    />
                  )}
                </div>
              </GlassCard>

              {/* M-Pesa Invoice History Dynamic Table */}
              <DashboardTable<InvoiceRow>
                title="Safaricom M-Pesa Receipts"
                icon={<CreditCard className="w-4.5 h-4.5 text-neon-purple" />}
                data={invoiceRows}
                columns={invoiceColumns}
                searchPlaceholder="Filter package name..."
                searchKeys={["service", "txnId"]}
                itemsPerPage={3}
                badgeContent="Official Safe Payments Timeline"
              />
            </AnimatedContainer>

            {/* Right Column: Encrypted QR Access Code Card + Notifications */}
            <AnimatedContainer type="slide-up" delay={0.18} className="md:col-span-5 space-y-6 flex flex-col items-center">
              {selectedTicket && selectedBooking ? (
                <QrTicketCard
                  ticket={selectedTicket}
                  booking={selectedBooking}
                  serviceName={selectedBooking.serviceId
                    ? selectedBooking.serviceId.split(",").map((id) => services[id] || id).join(" + ")
                    : "Washing & Detailing Pass"}
                  onCancel={() => handleCancel(selectedTicket.id, selectedBooking.id)}
                />
              ) : (
                <GlassCard interactive={false} className="border border-white/5 bg-black/60 p-8 text-center max-w-sm w-full">
                  <p className="text-xs text-gray-500 font-light">Select a detailing pass on the left to view the entry QR code.</p>
                </GlassCard>
              )}

              {/* Dynamic Customer Notifications panel */}
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-4 max-w-sm w-full">
                <div className="flex items-center justify-between border-b border-white/[0.03] pb-2.5">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-neon-cyan" />
                    Alerts & Notifications
                  </h3>
                  <button
                    onClick={markAllRead}
                    className="text-[8px] font-black uppercase text-neon-cyan hover:text-white transition-colors cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>

                <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="text-left space-y-1 relative pl-3.5 border-l border-white/[0.05]">
                      {!notif.read && (
                        <span className="absolute left-0 top-1 w-1.5 h-1.5 rounded-full bg-neon-cyan shadow-[0_0_8px_#00f0ff]" />
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn("text-[10px] font-bold", notif.read ? "text-gray-400" : "text-white")}>
                          {notif.title}
                        </span>
                        <span className="text-[8px] font-mono text-gray-600">{notif.time}</span>
                      </div>
                      <p className="text-[9px] text-gray-500 leading-normal font-light">{notif.message}</p>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </AnimatedContainer>

          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
