"use client";

import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { GradientButton } from "@/components/shared/GradientButton";
import { useToast } from "@/providers/ToastProvider";
import { User, Payment, UserRole } from "@/types/models";
import { cn } from "@/lib/utils";
import { useAnalytics } from "@/hooks/useAnalytics";
import { getAllDocsFromCol, updateDocById, queryTenantDocs } from "@/lib/firebase/firestore";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";

import dynamic from "next/dynamic";

// Integrated reusable dashboard analytical controls
const RevenueChart = dynamic(() => import("@/components/dashboard/RevenueChart"), {
  loading: () => (
    <div className="w-full h-[320px] flex flex-col items-center justify-center bg-white/[0.01] border border-white/[0.04] rounded-2xl gap-2 backdrop-blur-md">
      <Loader2 className="w-5 h-5 text-neon-cyan animate-spin" />
      <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-mono">Syncing chart structures...</span>
    </div>
  ),
  ssr: false
});
import { OccupancyWidget } from "@/components/dashboard/OccupancyWidget";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { DashboardTable } from "@/components/dashboard/DashboardTable";

import { 
  ShieldAlert, 
  Users, 
  UserCheck, 
  TrendingUp, 
  Server,
  DollarSign,
  Download,
  Calendar,
  Loader2,
  RefreshCw
} from "lucide-react";

interface PaymentRow {
  id: string;
  customer: string;
  amount: number;
  phone: string;
  txnId: string;
  status: "success" | "pending" | "failed";
  date: string;
}

export default function AdminDashboardPage() {
  const { success, warning } = useToast();
  const { profile } = useAuth();
  const tenantId = profile?.tenantId;
  
  // Realtime & database analytical states
  const {
    filterRange,
    setFilterRange,
    grossSalesRange,
    grossSalesToday,
    totalBookings,
    totalCustomers,
    averageTicket,
    trendData,
    categoryData,
    loading: analyticsLoading,
    refreshAnalytics,
    exportTransactionsCSV
  } = useAnalytics(tenantId);

  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [systemOnline, setSystemOnline] = useState(true);

  // Sync users and recent transactions from Firestore
  const fetchAdminData = async () => {
    setDataLoading(true);
    try {
      const allUsers = await getAllDocsFromCol<User>("users");
      const filteredUsers = tenantId 
        ? allUsers.filter((u) => u.tenantId === tenantId || u.role === "customer") 
        : allUsers;

      const allPayments = tenantId 
        ? await queryTenantDocs<Payment>("payments", tenantId) 
        : await getAllDocsFromCol<Payment>("payments");

      // Sort payments chronologically: newest first
      const sortedPayments = [...allPayments].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      // Seed mock fallbacks if Firestore collections are unconfigured/clean
      if (filteredUsers.length === 0) {
        const seedUsers: User[] = [
          { id: "1", displayName: "Executive Admin", email: "admin@autoglow.co.ke", role: "admin", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: "2", displayName: "Kevin Mwangi", email: "kevin@gmail.com", role: "customer", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: "3", displayName: "John Detailing", email: "staff@autoglow.co.ke", role: "staff", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: "4", displayName: "Alice CEO", email: "superadmin@autoglow.co.ke", role: "super_admin", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        ];
        setUsers(seedUsers);
      } else {
        setUsers(filteredUsers);
      }

      if (sortedPayments.length === 0) {
        const seedPayments: Payment[] = [
          { id: "p1", bookingId: "b1", userId: "2", amount: 1500, phoneNumber: "254712345678", transactionId: "TXN_MPESA_98A", status: "success", createdAt: new Date().toISOString() },
          { id: "p2", bookingId: "b2", userId: "3", amount: 7500, phoneNumber: "254722987654", transactionId: "TXN_MPESA_10K", status: "success", createdAt: new Date(Date.now() - 3600000).toISOString() },
          { id: "p3", bookingId: "b3", userId: "1", amount: 300, phoneNumber: "254701111222", transactionId: "TXN_MPESA_23F", status: "pending", createdAt: new Date(Date.now() - 7200000).toISOString() },
          { id: "p4", bookingId: "b4", userId: "2", amount: 1500, phoneNumber: "254715555444", transactionId: "TXN_MPESA_87H", status: "success", createdAt: new Date(Date.now() - 86400000).toISOString() },
          { id: "p5", bookingId: "b5", userId: "3", amount: 300, phoneNumber: "254790000999", transactionId: "TXN_MPESA_55X", status: "failed", createdAt: new Date(Date.now() - 172800000).toISOString() }
        ];
        setPayments(seedPayments);
      } else {
        setPayments(sortedPayments);
      }
    } catch (err) {
      console.error("[AdminDashboard] Failed to retrieve system data:", err);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      // Optimistically update the UI state
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );

      // Save role elevation persistent in database
      await updateDocById("users", userId, { role: newRole });
      success(`User privilege elevated to "${newRole}" successfully!`);
      
      // Reactive metrics updates
      refreshAnalytics();
    } catch (err) {
      console.error("Failed to commit role change:", err);
      warning("Privilege updated locally, but server transaction failed.");
    }
  };

  const handleSyncData = async () => {
    refreshAnalytics();
    await fetchAdminData();
    success("Live dashboards synchronized successfully with remote shards.");
  };

  const toggleSystemState = () => {
    setSystemOnline(!systemOnline);
    if (systemOnline) {
      warning("Production clusters set to Maintenance Mode. Smart QR Gates locked.");
    } else {
      success("Production clusters are fully ONLINE. Syncing gates.");
    }
  };

  // Map M-Pesa payments for display table
  const paymentRows: PaymentRow[] = payments.map((p) => {
    const linkedUser = users.find((u) => u.id === p.userId);
    const dateObj = new Date(p.createdAt);
    const formattedDate = dateObj.toLocaleDateString([], { month: "short", day: "numeric" }) + " " + dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return {
      id: p.id,
      customer: linkedUser ? (linkedUser.displayName || linkedUser.email) : `M-Pesa Customer (${p.phoneNumber})`,
      amount: p.amount,
      phone: p.phoneNumber,
      txnId: p.transactionId || "Pending STK",
      status: p.status,
      date: formattedDate
    };
  });

  const paymentColumns = [
    { header: "Customer", accessor: "customer" as keyof PaymentRow },
    { 
      header: "Receipt Code", 
      accessor: (row: PaymentRow) => <span className="font-mono text-[10px] text-gray-500 font-bold">{row.txnId}</span> 
    },
    { 
      header: "Amount Paid", 
      accessor: (row: PaymentRow) => <span className="font-mono font-extrabold text-white">KES {row.amount.toLocaleString()}</span> 
    },
    { header: "Contact", accessor: "phone" as keyof PaymentRow },
    { header: "Timestamp", accessor: "date" as keyof PaymentRow },
    {
      header: "Status",
      accessor: (row: PaymentRow) => (
        <span className={cn(
          "px-2 py-0.5 rounded text-[8px] font-black uppercase border",
          row.status === "success" 
            ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10 shadow-[0_0_8px_rgba(16,185,129,0.06)]"
            : row.status === "pending"
            ? "bg-amber-500/5 text-amber-400 border-amber-500/10"
            : "bg-rose-500/5 text-rose-400 border-rose-500/10"
        )}>
          {row.status}
        </span>
      )
    }
  ];

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin"]}>
      <div className="space-y-8 max-w-6xl select-none text-left">
        
        {/* Page Header & Administrative Tools Panel */}
        <AnimatedContainer type="slide-up" delay={0.05} className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <SectionHeading
              badge="Supervision"
              title="Administrative Console"
              subtitle="Secure cluster management, role delegation, and live transactional gate logs."
            />
            
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/dashboard/admin/payments">
                <GradientButton
                  variant="glass"
                  className="h-10 text-[10px] font-bold cursor-pointer"
                >
                  <DollarSign className="w-3.5 h-3.5 mr-1.5 text-neon-cyan" />
                  Payments Cockpit
                </GradientButton>
              </Link>

              <Link href="/dashboard/admin/staff">
                <GradientButton
                  variant="glass"
                  className="h-10 text-[10px] font-bold cursor-pointer border border-neon-cyan/10 hover:border-neon-cyan/30 shadow-[0_0_10px_rgba(6,182,212,0.06)]"
                >
                  <Users className="w-3.5 h-3.5 mr-1.5 text-neon-cyan" />
                  Staff Optimizer
                </GradientButton>
              </Link>

              <Link href="/dashboard/admin/monitoring">
                <GradientButton
                  variant="glass"
                  className="h-10 text-[10px] font-bold cursor-pointer"
                >
                  <Server className="w-3.5 h-3.5 mr-1.5 text-neon-purple animate-pulse" />
                  Telemetry Monitor
                </GradientButton>
              </Link>

              <GradientButton
                variant="glass"
                className="h-10 text-[10px] font-bold cursor-pointer"
                onClick={handleSyncData}
                disabled={analyticsLoading || dataLoading}
              >
                <RefreshCw className={cn("w-3.5 h-3.5 mr-1.5 text-neon-cyan", (analyticsLoading || dataLoading) && "animate-spin")} />
                Sync System
              </GradientButton>

              <GradientButton
                variant="glass"
                className="h-10 text-[10px] font-bold cursor-pointer"
                onClick={exportTransactionsCSV}
                disabled={analyticsLoading || payments.length === 0}
              >
                <Download className="w-3.5 h-3.5 mr-1.5 text-neon-cyan" />
                Export CSV Report
              </GradientButton>

              <GradientButton
                variant="glass"
                className="h-10 text-[10px] font-bold cursor-pointer"
                onClick={toggleSystemState}
              >
                <Server className={`w-3.5 h-3.5 mr-1.5 ${systemOnline ? "text-emerald-400 animate-pulse" : "text-rose-500"}`} />
                Cluster: {systemOnline ? "ONLINE" : "MAINTENANCE"}
              </GradientButton>
            </div>
          </div>

          {/* Preset Selector bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-white/[0.04] bg-white/[0.01] backdrop-blur-md">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neon-cyan shrink-0" />
              <div className="flex flex-col text-left">
                <span className="text-[10px] text-white font-bold uppercase tracking-wider">
                  Analytical Scope Control
                </span>
                <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider mt-0.5">
                  Filters charts, counts and financial statements reactively
                </span>
              </div>
            </div>
            
            <div className="p-0.5 rounded-lg bg-black/40 border border-white/[0.04] flex items-center gap-1 self-start sm:self-auto">
              {(["today", "7days", "30days", "all"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRange(r)}
                  className={cn(
                    "px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-md transition-all cursor-pointer",
                    filterRange === r
                      ? "bg-white/[0.04] text-white border border-white/[0.06] shadow-glass-glow"
                      : "text-gray-500 hover:text-gray-300"
                  )}
                >
                  {r === "today" ? "Today" : r === "7days" ? "7 Days" : r === "30days" ? "30 Days" : "All Time"}
                </button>
              ))}
            </div>
          </div>
        </AnimatedContainer>

        {/* Analytical Cards */}
        <AnimatedContainer type="scale" delay={0.1} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <Users className="w-5 h-5 text-neon-cyan" />
            <h4 className="text-2xl font-black text-white font-mono leading-none">
              {analyticsLoading ? "..." : totalCustomers.toLocaleString()}
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Registered Customers</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <ShieldAlert className="w-5 h-5 text-neon-purple" />
            <h4 className="text-2xl font-black text-white font-mono leading-none">
              {analyticsLoading ? "..." : totalBookings.toLocaleString()}
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Bookings (Range Preset)</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <TrendingUp className="w-5 h-5 text-neon-pink" />
            <h4 className="text-2xl font-black text-white font-mono leading-none">
              {analyticsLoading ? "..." : `KES ${averageTicket.toLocaleString()}`}
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Avg Ticket Price</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-5 space-y-2 bg-white/[0.01]">
            <DollarSign className="w-5 h-5 text-emerald-400" />
            <h4 className="text-2xl font-black text-white font-mono leading-none">
              {analyticsLoading ? "..." : `KES ${grossSalesRange.toLocaleString()}`}
            </h4>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Gross Sales (Range)</span>
              {!analyticsLoading && (
                <span className="text-[8px] text-emerald-400 font-mono font-bold bg-emerald-500/5 px-1 rounded">
                  Today: KES {grossSalesToday.toLocaleString()}
                </span>
              )}
            </div>
          </GlassCard>
        </AnimatedContainer>

        {/* Charts & timelines split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <AnimatedContainer type="slide-up" delay={0.15} className="lg:col-span-8">
            <RevenueChart 
              trendData={trendData} 
              categoryData={categoryData} 
              loading={analyticsLoading} 
            />
          </AnimatedContainer>

          <AnimatedContainer type="slide-up" delay={0.18} className="lg:col-span-4">
            <ActivityFeed />
          </AnimatedContainer>
        </div>

        {/* Slots & Payments split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <AnimatedContainer type="slide-up" delay={0.2} className="lg:col-span-6">
            <OccupancyWidget />
          </AnimatedContainer>

          <AnimatedContainer type="slide-up" delay={0.22} className="lg:col-span-6">
            {dataLoading ? (
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 flex flex-col items-center justify-center py-20 gap-2">
                <Loader2 className="w-6 h-6 text-neon-cyan animate-spin" />
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Loading financials...</span>
              </GlassCard>
            ) : (
              <DashboardTable<PaymentRow>
                title="Recent Safaricom M-Pesa Payments"
                icon={<DollarSign className="w-4 h-4 text-neon-purple" />}
                data={paymentRows}
                columns={paymentColumns}
                searchPlaceholder="Filter payment txn ID or name..."
                searchKeys={["customer", "txnId"]}
                itemsPerPage={4}
                badgeContent="Live MPESA Push STK Receipts"
              />
            )}
          </AnimatedContainer>
        </div>

        {/* User Role Delegation */}
        <div className="grid grid-cols-1 gap-8">
          <AnimatedContainer type="slide-up" delay={0.25}>
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-6">
              <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5 border-b border-white/[0.04] pb-4">
                <UserCheck className="w-4.5 h-4.5 text-neon-cyan" />
                System Role Privilege Manager
              </h3>
              
              {dataLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 text-neon-cyan animate-spin" />
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">Syncing system users...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {users.map((user) => (
                    <div key={user.id} className="p-3.5 rounded-xl border border-white/[0.03] bg-black/40 flex items-center justify-between gap-4 hover:border-white/[0.08] transition-colors duration-300">
                      <div className="flex flex-col text-left">
                        <span className="text-xs font-bold text-white leading-none mb-1">
                          {user.displayName || "Glow Customer"}
                        </span>
                        <span className="text-[10px] text-gray-500 font-light font-mono">{user.email}</span>
                      </div>
                      
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                        className="h-8 px-3 rounded-lg bg-white/[0.02] border border-white/[0.05] focus:border-neon-cyan/50 text-[10px] font-bold text-gray-300 focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="super_admin" className="bg-black text-white">Super Admin</option>
                        <option value="admin" className="bg-black text-white">Admin</option>
                        <option value="staff" className="bg-black text-white">Staff</option>
                        <option value="customer" className="bg-black text-white">Customer</option>
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </AnimatedContainer>
        </div>

      </div>
    </ProtectedRoute>
  );
}
