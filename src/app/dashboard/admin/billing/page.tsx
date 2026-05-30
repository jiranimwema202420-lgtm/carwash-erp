"use client";

import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { getDocById, updateDocById, queryDocsByConstraint } from "@/lib/firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase/client";
import { Organization, User, ParkingSlot } from "@/types/models";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { 
  CreditCard, 
  TrendingUp, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Users, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  Lock, 
  Loader2, 
  Check, 
  ExternalLink 
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

interface MockInvoice {
  id: string;
  date: string;
  amount: number;
  status: "paid" | "pending";
  method: string;
}

export default function SaaSAdminBillingPage() {
  const { profile } = useAuth();
  const { success, error, warning } = useToast();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Usage Statistics States
  const [staffCount, setStaffCount] = useState(0);
  const [slotCount, setSlotCount] = useState(0);
  
  // Plan Modification Modal states
  const [upgradePlanModal, setUpgradePlanModal] = useState<"growth" | "enterprise" | null>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  // Seed static mock invoices
  const mockInvoices: MockInvoice[] = [
    { id: "INV_9921", date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), amount: 6500, status: "paid", method: "M-Pesa Express" },
    { id: "INV_9901", date: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString(), amount: 6500, status: "paid", method: "M-Pesa Express" }
  ];

  // 1. Subscribe to Tenant Data & Organization updates
  useEffect(() => {
    const tenantId = profile?.tenantId || "org_carwash"; // Sandbox fallback
    
    if (!isFirebaseConfigured || !db) {
      setLoading(true);
      // Load Sandbox seeds
      const seedOrgs: Record<string, Organization> = {
        org_carwash: {
          id: "org_carwash",
          name: "SigNature Glow Auto Wash Ltd",
          tenantType: "carwash",
          subPlan: "growth",
          status: "active",
          email: "admin@sigglow.co.ke",
          phoneNumber: "254711223344",
          address: "Near Brookshine School, Kamulu, Nairobi",
          seatsLimit: 10,
          slotsLimit: 20,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        org_parking: {
          id: "org_parking",
          name: "AutoGlow Secure Valet & Parking",
          tenantType: "parking",
          subPlan: "free",
          status: "active",
          email: "billing@autopark.co.ke",
          phoneNumber: "254755667788",
          address: "Kamulu Bypass, Business District",
          seatsLimit: 3,
          slotsLimit: 5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      };

      const activeOrg = seedOrgs[tenantId] || seedOrgs.org_carwash;
      setOrganization(activeOrg);
      setStaffCount(2); // Simulated active staff
      setSlotCount(tenantId === "org_parking" ? 3 : 0); // Simulated active bays
      setLoading(false);
      return;
    }

    setLoading(true);
    
    // Subscribe to organization document updates
    const unsubOrg = onSnapshot(collection(db, "organizations"), (snapshot) => {
      const match = snapshot.docs.find((doc) => doc.id === tenantId);
      if (match) {
        setOrganization({ id: match.id, ...match.data() } as Organization);
      }
    });

    // Subscribe to count seats (active staff and admins under tenantId)
    const qStaff = query(collection(db, "users"), where("tenantId", "==", tenantId));
    const unsubStaff = onSnapshot(qStaff, (snapshot) => {
      setStaffCount(snapshot.size);
    });

    // Subscribe to count allocated slots/bays under tenantId
    const qSlots = query(collection(db, "parking_slots"), where("tenantId", "==", tenantId));
    const unsubSlots = onSnapshot(qSlots, (snapshot) => {
      setSlotCount(snapshot.size);
    });

    setLoading(false);

    return () => {
      unsubOrg();
      unsubStaff();
      unsubSlots();
    };
  }, [profile]);

  const handlePlanUpgrade = async (plan: "free" | "growth" | "enterprise") => {
    if (!organization) return;
    
    setModalSubmitting(true);
    try {
      const seatsLimit = plan === "free" ? 3 : plan === "growth" ? 10 : 9999;
      const slotsLimit = plan === "free" ? 5 : plan === "growth" ? 20 : 9999;

      if (isFirebaseConfigured) {
        await updateDocById<Organization>("organizations", organization.id, {
          subPlan: plan,
          seatsLimit,
          slotsLimit,
          updatedAt: new Date().toISOString()
        });
      } else {
        // Mock State update for sandbox demonstration
        setOrganization((prev) => prev ? { ...prev, subPlan: plan, seatsLimit, slotsLimit } : null);
      }

      success(`Plan successfully scaled to ${plan.toUpperCase()}! Your limits have been updated.`);
      setUpgradePlanModal(null);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : "Failed to update subscription plan.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const getPlanCost = (plan: "free" | "growth" | "enterprise") => {
    if (plan === "free") return "Ksh 0";
    if (plan === "growth") return "Ksh 6,500";
    return "Ksh 19,500";
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-neon-cyan animate-spin" />
      </div>
    );
  }

  const activePlan = organization?.subPlan || "free";
  const seatsLimit = organization?.seatsLimit || 3;
  const slotsLimit = organization?.slotsLimit || 5;

  const staffUsagePercent = Math.min(Math.round((staffCount / seatsLimit) * 100), 100);
  const slotsUsagePercent = Math.min(Math.round((slotCount / slotsLimit) * 100), 100);

  return (
    <ProtectedRoute allowedRoles={["super_admin", "admin"]}>
      <div className="space-y-10 max-w-7xl mx-auto px-6 py-8 select-none relative">
        {/* Glow ambient background graphics */}
        <div className="absolute top-10 left-1/3 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 -z-10 w-[350px] h-[350px] bg-neon-purple/5 blur-[150px] rounded-full pointer-events-none" />

        {/* Page Title */}
        <AnimatedContainer type="slide-up" delay={0.05}>
          <SectionHeading
            badge="SaaS Subscription"
            title="Billing &amp; Organization Quotas"
            subtitle={`Manage active quotas, subscription tier structures, and download invoices for ${organization?.name || "your organization"}.`}
          />
        </AnimatedContainer>

        {/* 1. Main Billing Cards Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Plan Card and Quotas - 8 Columns */}
          <AnimatedContainer type="slide-up" delay={0.1} className="lg:col-span-8 space-y-6">
            
            {/* Active Plan Detail GlassCard */}
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-8 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-gradient-to-bl from-neon-cyan/10 to-transparent blur-2xl rounded-full pointer-events-none" />
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-white/[0.04]">
                <div className="space-y-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[7.5px] font-black uppercase tracking-wider font-mono bg-white/[0.04] border border-white/[0.06] text-gray-400">
                    Active Subscription
                  </span>
                  <h3 className="text-2xl font-black text-white font-mono tracking-wide uppercase">
                    {activePlan} Tier
                  </h3>
                  <p className="text-[10px] text-gray-500 font-light flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Organization Account Status: <span className="font-mono text-emerald-400 font-bold uppercase">{organization?.status}</span>
                  </p>
                </div>
                
                <div className="text-left sm:text-right space-y-1">
                  <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider font-mono">Plan Fees</span>
                  <h2 className="text-3xl font-black text-white font-mono leading-none">
                    {getPlanCost(activePlan)}
                    <span className="text-xs text-gray-500 font-semibold font-sans">/mo</span>
                  </h2>
                </div>
              </div>

              {/* Tiers actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <div className="space-y-1 text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Next billing cycle</h4>
                  <p className="text-[9px] text-gray-500 font-medium">
                    Your next renewal invoice will be automatically generated on{" "}
                    <span className="text-gray-300 font-bold font-mono">
                      {new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
                    </span>.
                  </p>
                </div>

                <div className="flex items-center md:justify-end gap-3.5">
                  {activePlan !== "growth" && (
                    <button
                      onClick={() => setUpgradePlanModal("growth")}
                      className="px-4 py-2 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] hover:text-white text-gray-300 transition-all font-bold text-[9px] uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
                    >
                      Scale to Growth
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {activePlan !== "enterprise" && (
                    <button
                      onClick={() => setUpgradePlanModal("enterprise")}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-black hover:opacity-90 transition-all font-black text-[9px] uppercase tracking-wider cursor-pointer flex items-center gap-1.5 shadow-lg shadow-cyan-500/10"
                    >
                      Scale to Enterprise
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>

            {/* Quota Limits Tracker GlassCard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Staff seats quota card */}
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 text-left space-y-4">
                <div className="flex items-center justify-between pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-neon-cyan shrink-0">
                      <Users className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Staff Seats</h4>
                      <span className="text-[8px] text-gray-500 font-semibold tracking-wider font-mono">Team seat usage</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-white font-mono">
                    {staffCount} <span className="text-[9px] text-gray-600">/ {seatsLimit === 9999 ? "∞" : seatsLimit}</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${staffUsagePercent}%` }}
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        staffUsagePercent > 80 ? "bg-rose-500" : "bg-gradient-to-r from-cyan-400 to-blue-500"
                      )}
                    />
                  </div>
                  <p className="text-[8px] text-gray-500 font-light flex items-center justify-between">
                    <span>{staffUsagePercent}% seat usage</span>
                    {staffCount >= seatsLimit && <span className="text-rose-400 font-bold flex items-center gap-0.5"><Lock className="w-2.5 h-2.5" /> Seat Lock active</span>}
                  </p>
                </div>
              </GlassCard>

              {/* Slots allocations quota card */}
              <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 text-left space-y-4">
                <div className="flex items-center justify-between pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-neon-purple shrink-0">
                      <Layers className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex flex-col">
                      <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Bays &amp; Slots</h4>
                      <span className="text-[8px] text-gray-500 font-semibold tracking-wider font-mono">Allocation capacity</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-white font-mono">
                    {slotCount} <span className="text-[9px] text-gray-600">/ {slotsLimit === 9999 ? "∞" : slotsLimit}</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full bg-white/[0.03] rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${slotsUsagePercent}%` }}
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        slotsUsagePercent > 80 ? "bg-rose-500" : "bg-gradient-to-r from-purple-400 to-pink-500"
                      )}
                    />
                  </div>
                  <p className="text-[8px] text-gray-500 font-light flex items-center justify-between">
                    <span>{slotsUsagePercent}% allocation usage</span>
                    {slotCount >= slotsLimit && <span className="text-rose-400 font-bold flex items-center gap-0.5"><Lock className="w-2.5 h-2.5" /> Allocation Lock</span>}
                  </p>
                </div>
              </GlassCard>
            </div>

          </AnimatedContainer>

          {/* Quick SaaS Info Panels - 4 Columns */}
          <AnimatedContainer type="slide-up" delay={0.15} className="lg:col-span-4 space-y-6">
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 text-left space-y-5">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-neon-cyan" />
                Plan Boundary Information
              </h4>
              
              <div className="space-y-3.5 text-[9px] leading-relaxed text-gray-500 font-light">
                <p>
                  SaaS limits are strictly enforced at the database level using tenant-secure validation engines.
                </p>
                <div className="p-3 bg-black/40 border border-white/[0.02] rounded-xl font-mono text-[8px] space-y-1.5 text-gray-400">
                  <p className="text-white font-bold uppercase tracking-wider">Plan Boundaries:</p>
                  <p>• **Free Tier**: 3 seats, 5 slots. Recommended for single garage micro-providers.</p>
                  <p>• **Growth Tier**: 10 seats, 20 slots. Best for scaling multi-station hubs.</p>
                  <p>• **Enterprise**: Unlimited. For high-volume multi-location franchises.</p>
                </div>
                <p>
                  If your slots or staff allocations reach plan bounds, the system locks additional entries automatically. Scale your plan upwards to unlock capacity instantly.
                </p>
              </div>
            </GlassCard>
          </AnimatedContainer>

        </div>

        {/* 2. Billing Invoices Logs */}
        <AnimatedContainer type="slide-up" delay={0.2}>
          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.03] pb-3 text-left">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4.5 h-4.5 text-neon-cyan shrink-0" />
                <div className="flex flex-col">
                  <h4 className="text-xs font-bold text-white tracking-wide">Invoicing Registry &amp; History</h4>
                  <span className="text-[8px] text-gray-500 font-semibold tracking-widest uppercase mt-0.5">Mock invoice transcripts</span>
                </div>
              </div>
            </div>

            {/* Invoices list */}
            <div className="overflow-x-auto border border-white/[0.02] bg-black/20 rounded-2xl">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/[0.03] bg-white/[0.01] text-[8px] font-black uppercase tracking-widest text-gray-500 font-mono">
                    <th className="px-6 py-4">Invoice ID</th>
                    <th className="px-6 py-4">Billing Date</th>
                    <th className="px-6 py-4">Billing Amount</th>
                    <th className="px-6 py-4">Payment Method</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.02] text-xs">
                  {mockInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/[0.01] transition-all font-mono text-[9px]">
                      <td className="px-6 py-4 font-black text-white">{inv.id}</td>
                      <td className="px-6 py-4 text-gray-400">
                        {new Date(inv.date).toLocaleString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="px-6 py-4 text-neon-cyan font-black">
                        {formatCurrency(inv.amount)}
                      </td>
                      <td className="px-6 py-4 text-gray-500 font-medium">{inv.method}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[7.5px] font-black uppercase tracking-wider font-mono border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button className="p-1 rounded bg-white/[0.02] border border-white/[0.04] text-gray-500 hover:text-white transition-all cursor-pointer">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </AnimatedContainer>

        {/* 3. Upgrade Scaling Dialog Modal Overlay */}
        {upgradePlanModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in select-none">
            <GlassCard 
              interactive={false} 
              glowColor={upgradePlanModal === "growth" ? "cyan" : "purple"}
              className="border border-white/10 bg-[#030303] max-w-sm w-full p-8 rounded-3xl space-y-6 shadow-2xl"
            >
              <div className="text-left space-y-1.5">
                <h3 className="text-lg font-black text-white tracking-wide flex items-center gap-2">
                  <Sparkles className={cn(
                    "w-5 h-5",
                    upgradePlanModal === "growth" ? "text-neon-cyan" : "text-neon-purple"
                  )} />
                  Scale Organization Plan
                </h3>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  You are scaling your tenant subscription to the <span className="font-mono font-bold text-white uppercase">{upgradePlanModal}</span> tier.
                </p>
              </div>

              {/* Informative Quota Change Grid */}
              <div className="p-4 bg-white/[0.01] border border-white/[0.03] rounded-2xl text-xs space-y-3 text-left">
                <h4 className="text-[9px] font-black uppercase tracking-widest text-gray-500 font-mono">Quota Upgrades:</h4>
                <div className="grid grid-cols-2 gap-4 font-mono text-[9px] text-gray-400">
                  <div className="space-y-0.5">
                    <span className="text-[7.5px] uppercase tracking-wider text-gray-600">Seats Limits</span>
                    <p className="text-white font-bold">{upgradePlanModal === "growth" ? "10 Seats" : "Unlimited"}</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[7.5px] uppercase tracking-wider text-gray-600">Slots Limits</span>
                    <p className="text-white font-bold">{upgradePlanModal === "growth" ? "20 Slots" : "Unlimited"}</p>
                  </div>
                </div>
                <div className="border-t border-white/[0.04] pt-2.5 flex items-center justify-between text-xs font-mono">
                  <span className="text-[8px] uppercase tracking-wider text-gray-500">Subscription Cost</span>
                  <p className="font-black text-neon-cyan">{getPlanCost(upgradePlanModal)}/mo</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <button
                  type="button"
                  onClick={() => setUpgradePlanModal(null)}
                  disabled={modalSubmitting}
                  className="h-10 text-[10px] font-bold uppercase tracking-wider rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handlePlanUpgrade(upgradePlanModal)}
                  disabled={modalSubmitting}
                  className={cn(
                    "h-10 text-[10px] font-black uppercase tracking-wider rounded-xl text-black transition-all cursor-pointer shadow-lg disabled:opacity-50",
                    upgradePlanModal === "growth" 
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 shadow-cyan-500/10" 
                      : "bg-gradient-to-r from-purple-400 to-pink-500 shadow-purple-500/10"
                  )}
                >
                  {modalSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Confirm Scale"
                  )}
                </button>
              </div>
            </GlassCard>
          </div>
        )}

      </div>
    </ProtectedRoute>
  );
}
