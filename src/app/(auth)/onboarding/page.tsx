"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/providers/ToastProvider";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { addDocToCol, updateDocById } from "@/lib/firebase/firestore";
import { Organization, User } from "@/types/models";
import { 
  Building2, 
  Sparkles, 
  Car, 
  SquareParking, 
  Brush, 
  ShieldCheck, 
  ArrowRight, 
  Loader2, 
  Mail, 
  Phone, 
  MapPin 
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, loading: authLoading, isAuthenticated } = useAuth();
  const { success, warning, error } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields State
  const [orgName, setOrgName] = useState("");
  const [tenantType, setTenantType] = useState<"carwash" | "parking" | "cleaning">("carwash");
  const [subPlan, setSubPlan] = useState<"free" | "growth" | "enterprise">("free");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");

  // Re-route if user is already onboarded or unauthenticated
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (profile?.tenantId) {
      success("Your account is already linked to a registered organization. Redirecting...");
      router.push("/dashboard/admin");
    }
  }, [authLoading, isAuthenticated, profile, router]);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1 && !orgName.trim()) {
      warning("Please enter a valid business organization name.");
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setStep((prev) => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !email.trim() || !address.trim()) {
      warning("Please fill out all required onboarding fields.");
      return;
    }

    setSubmitting(true);
    try {
      const seatsLimit = subPlan === "free" ? 3 : subPlan === "growth" ? 10 : 9999;
      const slotsLimit = subPlan === "free" ? 5 : subPlan === "growth" ? 20 : 9999;

      const orgPayload: Omit<Organization, "id"> = {
        name: orgName,
        tenantType,
        subPlan,
        status: "active",
        email,
        phoneNumber: phoneNumber || undefined,
        address,
        seatsLimit,
        slotsLimit,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 1. Register Organization in database
      const newOrg = await addDocToCol<Organization>("organizations", orgPayload);

      // 2. Link this User Profile to the new Organization as Admin
      if (profile?.id) {
        await updateDocById<User>("users", profile.id, {
          tenantId: newOrg.id,
          role: "admin" // Promote to tenant Admin if they created the organization
        });
      }

      success(`Successfully registered ${orgName}! Launching SaaS dashboard...`);
      
      // Delay slightly for Firestore write sync
      setTimeout(() => {
        // Dynamic full page reload to force sync Auth state profile
        window.location.href = "/dashboard/admin";
      }, 1000);
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : "Failed to finalize organization onboarding.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || (isAuthenticated && profile?.tenantId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030303]">
        <Loader2 className="w-10 h-10 text-neon-cyan animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030303] text-white relative flex items-center justify-center p-6 select-none overflow-hidden">
      {/* Background neon ambient graphics */}
      <div className="absolute top-10 left-1/4 w-[350px] h-[350px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[400px] h-[400px] bg-neon-purple/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="w-full max-w-2xl space-y-8 relative z-10">
        
        {/* Title Badge Header */}
        <AnimatedContainer type="slide-up" delay={0.05} className="text-center">
          <SectionHeading
            badge="SaaS Platform Onboarding"
            title="Register Your Business Organization"
            subtitle="Establish your business tenant, select your target sector, and launch in minutes."
          />
        </AnimatedContainer>

        <AnimatedContainer type="slide-up" delay={0.1}>
          <GlassCard interactive={false} className="border border-white/5 bg-black/60 p-8 rounded-3xl relative overflow-hidden shadow-2xl">
            {/* Step Counter Indicator */}
            <div className="flex items-center justify-between mb-8 border-b border-white/[0.04] pb-4">
              <span className="text-[10px] font-black uppercase tracking-wider font-mono text-gray-500">
                Step {step} of 3
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`w-5 h-1 rounded transition-all duration-300 ${
                      step >= s ? "bg-neon-cyan" : "bg-white/[0.05]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: IDENTITY & SECTOR */}
            {step === 1 && (
              <form onSubmit={handleNextStep} className="space-y-6 text-left">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Organization / Business Name *
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="e.g. AutoGlow Eastlands Hub"
                      className="w-full h-12 pl-12 pr-4 rounded-xl bg-black/40 border border-white/[0.04] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Select Your Business Sector *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Car Wash */}
                    <div
                      onClick={() => setTenantType("carwash")}
                      className={`p-5 rounded-2xl border text-center space-y-3 cursor-pointer transition-all duration-300 ${
                        tenantType === "carwash"
                          ? "border-neon-cyan bg-neon-cyan/[0.02] shadow-[0_0_15px_rgba(0,240,255,0.05)]"
                          : "border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08]"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center border transition-all ${
                        tenantType === "carwash" ? "border-neon-cyan/30 text-neon-cyan" : "border-white/5 text-gray-500"
                      }`}>
                        <Car className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Car Wash Business</h4>
                        <p className="text-[8px] text-gray-500 font-light leading-relaxed">Washes, detailing stations, dynamic services.</p>
                      </div>
                    </div>

                    {/* Parking Location */}
                    <div
                      onClick={() => setTenantType("parking")}
                      className={`p-5 rounded-2xl border text-center space-y-3 cursor-pointer transition-all duration-300 ${
                        tenantType === "parking"
                          ? "border-neon-cyan bg-neon-cyan/[0.02] shadow-[0_0_15px_rgba(0,240,255,0.05)]"
                          : "border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08]"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center border transition-all ${
                        tenantType === "parking" ? "border-neon-cyan/30 text-neon-cyan" : "border-white/5 text-gray-500"
                      }`}>
                        <SquareParking className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Parking Location</h4>
                        <p className="text-[8px] text-gray-500 font-light leading-relaxed">Secure bays, reservation grids, slots maps.</p>
                      </div>
                    </div>

                    {/* Cleaning Company */}
                    <div
                      onClick={() => setTenantType("cleaning")}
                      className={`p-5 rounded-2xl border text-center space-y-3 cursor-pointer transition-all duration-300 ${
                        tenantType === "cleaning"
                          ? "border-neon-cyan bg-neon-cyan/[0.02] shadow-[0_0_15px_rgba(0,240,255,0.05)]"
                          : "border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08]"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl mx-auto flex items-center justify-center border transition-all ${
                        tenantType === "cleaning" ? "border-neon-cyan/30 text-neon-cyan" : "border-white/5 text-gray-500"
                      }`}>
                        <Brush className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-wider text-white">Cleaning Agency</h4>
                        <p className="text-[8px] text-gray-500 font-light leading-relaxed">Home &amp; office clean checksheets, staff lists.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl text-black font-black uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 hover:opacity-90 shadow-lg shadow-cyan-500/10 cursor-pointer"
                >
                  Configure Billing &amp; Plan
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* STEP 2: SUBSCRIPTION PLAN */}
            {step === 2 && (
              <div className="space-y-6 text-left">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Select SaaS Subscription Tier
                  </label>
                  <p className="text-[9px] text-gray-500 font-light leading-relaxed pb-2">
                    Plans scale seamlessly. Upgrades or seat changes are managed directly in your billing cockpit.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Free Plan */}
                  <div
                    onClick={() => setSubPlan("free")}
                    className={`p-6 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition-all duration-300 relative ${
                      subPlan === "free"
                        ? "border-neon-cyan bg-neon-cyan/[0.01] shadow-[0_0_15px_rgba(0,240,255,0.04)]"
                        : "border-white/[0.04] bg-white/[0.01]"
                    }`}
                  >
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase tracking-wider font-mono text-gray-500">Free Tier</span>
                      <h3 className="text-xl font-black text-white font-mono leading-none pt-1">
                        Ksh 0
                        <span className="text-[9px] text-gray-500 font-medium">/mo</span>
                      </h3>
                      <ul className="space-y-2 pt-4 text-[8px] text-gray-400 font-medium font-mono">
                        <li className="flex items-center gap-1.5">✓ 3 Staff Seats</li>
                        <li className="flex items-center gap-1.5">✓ 5 Allocation Slots</li>
                        <li className="flex items-center gap-1.5">✓ Basic Telemetry</li>
                      </ul>
                    </div>
                  </div>

                  {/* Growth Plan */}
                  <div
                    onClick={() => setSubPlan("growth")}
                    className={`p-6 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition-all duration-300 relative ${
                      subPlan === "growth"
                        ? "border-neon-cyan bg-neon-cyan/[0.01] shadow-[0_0_15px_rgba(0,240,255,0.04)]"
                        : "border-white/[0.04] bg-white/[0.01]"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[8px] font-black uppercase tracking-wider font-mono text-neon-cyan">Growth Plan</span>
                        <span className="px-1.5 py-0.5 rounded bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan text-[6px] font-black uppercase tracking-widest font-mono">Popular</span>
                      </div>
                      <h3 className="text-xl font-black text-white font-mono leading-none pt-1">
                        Ksh 6,500
                        <span className="text-[9px] text-gray-500 font-medium">/mo</span>
                      </h3>
                      <ul className="space-y-2 pt-4 text-[8px] text-gray-400 font-medium font-mono">
                        <li className="flex items-center gap-1.5">✓ 10 Staff Seats</li>
                        <li className="flex items-center gap-1.5">✓ 20 Allocation Slots</li>
                        <li className="flex items-center gap-1.5">✓ Full PWA Support</li>
                        <li className="flex items-center gap-1.5">✓ Analytics Insights</li>
                      </ul>
                    </div>
                  </div>

                  {/* Enterprise Plan */}
                  <div
                    onClick={() => setSubPlan("enterprise")}
                    className={`p-6 rounded-2xl border text-left flex flex-col justify-between cursor-pointer transition-all duration-300 relative ${
                      subPlan === "enterprise"
                        ? "border-neon-cyan bg-neon-cyan/[0.01] shadow-[0_0_15px_rgba(0,240,255,0.04)]"
                        : "border-white/[0.04] bg-white/[0.01]"
                    }`}
                  >
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase tracking-wider font-mono text-neon-purple">Enterprise</span>
                      <h3 className="text-xl font-black text-white font-mono leading-none pt-1">
                        Ksh 19,500
                        <span className="text-[9px] text-gray-500 font-medium">/mo</span>
                      </h3>
                      <ul className="space-y-2 pt-4 text-[8px] text-gray-400 font-medium font-mono">
                        <li className="flex items-center gap-1.5">✓ Unlimited Seats</li>
                        <li className="flex items-center gap-1.5">✓ Unlimited Slots</li>
                        <li className="flex items-center gap-1.5">✓ Dedicated SLA Support</li>
                        <li className="flex items-center gap-1.5">✓ Custom Integrations</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="h-11 rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white transition-all cursor-pointer font-black text-[10px] uppercase tracking-wider"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="h-11 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl text-black font-black uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 hover:opacity-90 shadow-lg shadow-cyan-500/10 cursor-pointer"
                  >
                    Contact &amp; Details
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: CONTACT & SUBMISSION */}
            {step === 3 && (
              <form onSubmit={handleSubmit} className="space-y-6 text-left">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Review Selections
                  </label>
                  <div className="p-4 bg-white/[0.01] border border-white/[0.02] rounded-2xl flex items-center justify-between text-xs font-mono">
                    <div className="text-left space-y-0.5">
                      <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Business Identity</span>
                      <p className="font-bold text-white uppercase">{orgName || "Not Set"}</p>
                    </div>
                    <div className="text-right space-y-0.5">
                      <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Selected Plan</span>
                      <p className="font-bold text-neon-cyan uppercase">{subPlan} Plan</p>
                    </div>
                  </div>
                </div>

                {/* Billing Email */}
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Business / Billing Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. invoicing@autoglow.co.ke"
                      className="w-full h-12 pl-12 pr-4 rounded-xl bg-black/40 border border-white/[0.04] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Phone number */}
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Business Cellular (Optional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="e.g. 254711223344"
                      className="w-full h-12 pl-12 pr-4 rounded-xl bg-black/40 border border-white/[0.04] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Physical Location Address */}
                <div className="space-y-2">
                  <label className="text-[9px] uppercase font-black tracking-widest text-gray-500 font-mono">
                    Physical Location Address *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. Kamulu Bypass, Kamulu near Brookshine School"
                      className="w-full h-12 pl-12 pr-4 rounded-xl bg-black/40 border border-white/[0.04] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={submitting}
                    className="h-11 rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white transition-all cursor-pointer font-black text-[10px] uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-xl text-black font-black uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 hover:opacity-90 shadow-lg shadow-cyan-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Onboarding...
                      </>
                    ) : (
                      <>
                        Finalize &amp; Launch
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

          </GlassCard>
        </AnimatedContainer>

      </div>
    </div>
  );
}
