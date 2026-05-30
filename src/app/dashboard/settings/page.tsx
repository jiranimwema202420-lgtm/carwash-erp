"use client";

import React, { useState, useEffect } from "react";
import { useTheme } from "@/providers/ThemeProvider";
import { useAuth } from "@/hooks/useAuth";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { isFirebaseConfigured } from "@/lib/firebase/client";
import { sendWhatsAppMessage } from "@/lib/notifications/whatsapp";
import { useToast } from "@/providers/ToastProvider";
import { 
  Database, 
  Moon, 
  Sparkles, 
  Eye,
  MessageSquare,
  Smartphone,
  Send,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  Save as SaveIcon
} from "lucide-react";

interface WhatsAppTestResult {
  status?: "sent" | "delivered" | "failed";
  mode?: "live" | "sandbox";
  to?: string;
  response?: unknown;
  error?: string;
}

export default function PreferencesPage() {
  const { theme, setTheme } = useTheme();
  const { profile, updateProfile } = useAuth();
  const { success, error: toastError } = useToast();

  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Opt-in preferences
  const [optInBookings, setOptInBookings] = useState(true);
  const [optInBays, setOptInBays] = useState(true);
  const [optInPickup, setOptInPickup] = useState(true);

  // Sync profile state on load
  useEffect(() => {
    if (profile) {
      setProfileName(profile.displayName || "");
      setProfilePhone(profile.phoneNumber || "");
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName || profileName.trim().length < 3) {
      toastError("Display Name must be at least 3 characters.");
      return;
    }
    const phoneRegex = /^(?:254|\+254|0)?(7|1)\d{8}$/;
    if (profilePhone && !phoneRegex.test(profilePhone)) {
      toastError("Please enter a valid Safaricom phone number (e.g. 0712345678).");
      return;
    }

    setUpdatingProfile(true);
    try {
      await updateProfile(profileName, profilePhone || undefined);
      success("Profile details updated successfully and synchronized!");
    } catch (err) {
      console.error(err);
      toastError("Failed to update profile details.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Test message states
  const [testNumber, setTestNumber] = useState("");
  const [testTemplate, setTestTemplate] = useState("payment_success");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResponse, setTestResponse] = useState<WhatsAppTestResult | null>(null);

  // Load preferences from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedBookings = localStorage.getItem("whatsapp_opt_in_bookings");
      const storedBays = localStorage.getItem("whatsapp_opt_in_bays");
      const storedPickup = localStorage.getItem("whatsapp_opt_in_pickup");

      if (storedBookings !== null) setOptInBookings(storedBookings === "true");
      if (storedBays !== null) setOptInBays(storedBays === "true");
      if (storedPickup !== null) setOptInPickup(storedPickup === "true");
    }
  }, []);

  // Save to localStorage when changed
  const handleToggle = (key: string, value: boolean, setter: (val: boolean) => void) => {
    setter(value);
    localStorage.setItem(key, String(value));
    success("WhatsApp notification preference saved.");
  };

  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testNumber) {
      toastError("Please enter a valid phone number.");
      return;
    }

    setSendingTest(true);
    setTestResponse(null);

    try {
      const variables: Record<string, Record<string, unknown>> = {
        payment_success: { customerName: "Test Client", amount: 7500, receipt: "MPESA_TST888_REC" },
        bay_allocated: { customerName: "Test Client", bayNumber: "Bay-K3", bookingId: "mock-booking-id" },
        ready_for_pickup: { customerName: "Test Client", bookingId: "mock-booking-id" }
      };

      const result = await sendWhatsAppMessage(
        testNumber,
        testTemplate,
        variables[testTemplate] || { customerName: "Test Client" }
      );

      setTestResponse(result);
      if (result.status === "sent" || result.status === "delivered") {
        success(`Test message dispatched via ${result.mode ? result.mode.toUpperCase() : "SANDBOX"} simulator!`);
      } else {
        toastError("Failed to send WhatsApp message.");
      }
    } catch (err: unknown) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : "Failed to dispatch message.";
      toastError(errMsg);
      setTestResponse({ error: errMsg });
    } finally {
      setSendingTest(false);
    }
  };

  // Mock text generator for simulator screen
  const getMockText = () => {
    switch (testTemplate) {
      case "payment_success":
        return "Hi Test Client, your payment of KES 7,500 has been successfully processed! Receipt: MPESA_TST888_REC. Your booking is scheduled.";
      case "bay_allocated":
        return "Hello Test Client, your vehicle has been checked in and allocated to Bay-K3! Our detailers have commenced work.";
      case "ready_for_pickup":
        return "Great news Test Client! Detailing checklist is fully complete. Your vehicle is shining and ready for pickup!";
      default:
        return "Hi Test Client, welcome to AutoGlow services WhatsApp notifications portal.";
    }
  };

  return (
    <div className="space-y-8 max-w-5xl text-left select-none">
      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Preferences"
          title="System Settings"
          subtitle="Configure portal themes, notification channels, and inspect your database/Firebase deployment environment parameters."
        />
      </AnimatedContainer>

      {/* Main Settings Panel */}
      <AnimatedContainer type="scale" delay={0.12} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Details Settings */}
          {profile && (
            <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-neon-cyan/5 border border-neon-cyan/15 text-neon-cyan">
                  <UserIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-white tracking-wide">
                      Profile Information
                    </h3>
                    <p className="text-xs text-gray-500 font-light mt-0.5">
                      Manage your personal details. Changes are synchronized reactively inside your detailing reservations.
                    </p>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-4 max-w-xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Display Name</label>
                        <div className="relative flex items-center">
                          <UserIcon className="w-4 h-4 text-gray-500 absolute left-3" />
                          <input
                            type="text"
                            required
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            placeholder="Kevin Mwangi"
                            className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Safaricom Line</label>
                        <div className="relative flex items-center">
                          <PhoneIcon className="w-4 h-4 text-gray-500 absolute left-3" />
                          <input
                            type="tel"
                            value={profilePhone}
                            onChange={(e) => setProfilePhone(e.target.value)}
                            placeholder="0712345678"
                            className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Email Address (Read-Only)</label>
                      <div className="relative flex items-center">
                        <MailIcon className="w-4 h-4 text-gray-600 absolute left-3" />
                        <input
                          type="email"
                          disabled
                          value={profile.email}
                          className="w-full h-10 pl-9 pr-4 rounded-xl bg-black/40 border border-white/[0.02] text-xs text-gray-500 font-mono focus:outline-none cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={updatingProfile}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-6 rounded-xl bg-gradient-to-r from-neon-cyan to-blue-600 text-black hover:from-cyan-400 hover:to-blue-500 font-extrabold text-xs shadow-lg shadow-cyan-500/10 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <SaveIcon className="w-3.5 h-3.5" />
                      {updatingProfile ? "Saving Profile..." : "Save Profile Details"}
                    </button>
                  </form>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Theme Settings */}
          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-gray-400">
                <Eye className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">
                    Theme Appearance
                  </h3>
                  <p className="text-xs text-gray-500 font-light mt-0.5">
                    Select between deep tech dark theme and fluorescent deep space styling modes.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <button
                    onClick={() => setTheme("dark")}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      theme === "dark"
                        ? "border-neon-cyan/40 bg-neon-cyan/5 text-white"
                        : "border-white/[0.04] bg-white/[0.01] text-gray-400 hover:text-white"
                    }`}
                  >
                    <Moon className="w-5 h-5" />
                    <span className="text-xs font-bold">Glassmorphism Dark</span>
                  </button>

                  <button
                    onClick={() => setTheme("deep-space")}
                    className={`p-4 rounded-xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      theme === "deep-space"
                        ? "border-neon-purple/40 bg-neon-purple/5 text-white"
                        : "border-white/[0.04] bg-white/[0.01] text-gray-400 hover:text-white"
                    }`}
                  >
                    <Sparkles className="w-5 h-5" />
                    <span className="text-xs font-bold">Deep Space Aurora</span>
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Database Status Info */}
          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-gray-400">
                <Database className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">
                    Database & Deployment
                  </h3>
                  <p className="text-xs text-gray-500 font-light mt-0.5">
                    Inspect active server database nodes and environment metadata credentials.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/40 border border-white/[0.04] max-w-xl space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Service Deployment Mode:</span>
                    <span className="font-semibold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md text-[10px]">
                      Live Development
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Firebase Configuration Link:</span>
                    {isFirebaseConfigured ? (
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Connected to Firestore
                      </span>
                    ) : (
                      <span className="font-bold text-amber-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Local Sandbox Fallback Active
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Zustand Cache Store:</span>
                    <span className="font-bold text-white">Active (Hydrated in RAM)</span>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Premium WhatsApp Alerts Preference Manager */}
          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-neon-cyan">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">
                    WhatsApp Order Notifications
                  </h3>
                  <p className="text-xs text-gray-500 font-light mt-0.5">
                    Opt-in to automatic mobile notifications and live WhatsApp delivery confirmations.
                  </p>
                </div>

                <div className="space-y-3 max-w-xl">
                  {/* Preferences Toggles */}
                  <div className="flex items-center justify-between p-3 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white">Payment & Confirmation Receipts</span>
                      <span className="text-[10px] text-gray-500 font-light">Dispatches instant WhatsApp confirmation upon M-Pesa reconcile success</span>
                    </div>
                    <button
                      onClick={() => handleToggle("whatsapp_opt_in_bookings", !optInBookings, setOptInBookings)}
                      className={`text-[9px] font-extrabold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        optInBookings 
                          ? "border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan" 
                          : "border-white/[0.04] bg-white/[0.01] text-gray-500 hover:text-white"
                      }`}
                    >
                      {optInBookings ? "ENABLED" : "DISABLED"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white">Detailing Bay Allocations</span>
                      <span className="text-[10px] text-gray-500 font-light">Trigger real-time alert once vehicle booking slot transitions to occupied</span>
                    </div>
                    <button
                      onClick={() => handleToggle("whatsapp_opt_in_bays", !optInBays, setOptInBays)}
                      className={`text-[9px] font-extrabold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        optInBays 
                          ? "border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan" 
                          : "border-white/[0.04] bg-white/[0.01] text-gray-500 hover:text-white"
                      }`}
                    >
                      {optInBays ? "ENABLED" : "DISABLED"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl border border-white/[0.04] bg-white/[0.01]">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white">Ready-for-Pickup Checklist Alerts</span>
                      <span className="text-[10px] text-gray-500 font-light">Send ready-for-pickup notice when staff checklist marks the task complete</span>
                    </div>
                    <button
                      onClick={() => handleToggle("whatsapp_opt_in_pickup", !optInPickup, setOptInPickup)}
                      className={`text-[9px] font-extrabold px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                        optInPickup 
                          ? "border-neon-cyan/40 bg-neon-cyan/10 text-neon-cyan" 
                          : "border-white/[0.04] bg-white/[0.01] text-gray-500 hover:text-white"
                      }`}
                    >
                      {optInPickup ? "ENABLED" : "DISABLED"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* WhatsApp Premium Glassmorphic Simulator & Tester Panel */}
        <div className="space-y-6">
          <GlassCard interactive={false} className="border border-white/[0.04] bg-gradient-to-br from-emerald-500/5 via-transparent to-neon-cyan/5 p-1 relative overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-neon-cyan/10 opacity-30 blur-2xl -z-10" />
            <div className="bg-black/80 backdrop-blur-xl p-6 rounded-[22px] border border-white/[0.04] space-y-6">
              
              <div>
                <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
                  <Smartphone className="w-5 h-5 text-neon-cyan" />
                  WhatsApp Sandbox Simulator
                </h3>
                <p className="text-[10px] text-gray-500 font-light mt-0.5">
                  Verify number routing, dispatch mock WhatsApp alerts, and inspect live sandbox delivery logs.
                </p>
              </div>

              {/* Smartphone UI Mockup */}
              <div className="relative mx-auto max-w-[240px] aspect-[9/18] rounded-[36px] border-[5px] border-white/[0.08] bg-black shadow-2xl p-2.5 overflow-hidden flex flex-col">
                {/* Notch */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-4 rounded-full bg-white/[0.08] z-20 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/[0.1] mr-1" />
                  <span className="w-4 h-1 rounded-full bg-white/[0.1]" />
                </div>

                {/* WhatsApp Chat screen mockup */}
                <div className="flex-1 rounded-[28px] bg-[#0b141a] overflow-hidden flex flex-col text-[8px] font-sans relative">
                  {/* Chat header */}
                  <div className="bg-[#1f2c34] p-2 pt-5 flex items-center gap-1.5 shrink-0 border-b border-[#2a3942]">
                    <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-white text-[6px]">AG</div>
                    <div className="flex flex-col leading-none">
                      <span className="text-white font-bold text-[7px]">AutoGlow Services</span>
                      <span className="text-emerald-400 text-[5px] mt-0.5">Official Business Account</span>
                    </div>
                  </div>

                  {/* Chat body background */}
                  <div className="flex-1 p-2 overflow-y-auto space-y-2 flex flex-col justify-end bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-cover">
                    {/* Chat Bubble */}
                    <div className="bg-[#005c4b] text-white p-2 rounded-xl rounded-tr-none self-end max-w-[90%] leading-relaxed shadow-sm">
                      <p className="text-[8px] font-medium leading-normal">{getMockText()}</p>
                      <span className="text-[5px] text-gray-400 block text-right mt-1">19:57 ✔✔</span>
                    </div>
                  </div>

                  {/* Chat footer */}
                  <div className="bg-[#1f2c34] p-1.5 flex items-center gap-1.5 shrink-0">
                    <div className="flex-1 bg-[#2a3942] rounded-full px-2 py-0.5 text-gray-400 text-[6px]">Message...</div>
                    <div className="w-4 h-4 rounded-full bg-[#00a884] flex items-center justify-center"><Send className="w-2.5 h-2.5 text-white" /></div>
                  </div>
                </div>
              </div>

              {/* Live Dispatch Form */}
              <form onSubmit={handleSendTestMessage} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Phone Number</label>
                  <input
                    type="text"
                    value={testNumber}
                    onChange={(e) => setTestNumber(e.target.value)}
                    placeholder="e.g. 0712345678 or +254..."
                    className="w-full text-xs text-white placeholder-gray-600 bg-white/[0.02] border border-white/[0.06] rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500/50 transition-all font-mono animate-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Template Type</label>
                  <select
                    value={testTemplate}
                    onChange={(e) => setTestTemplate(e.target.value)}
                    className="w-full text-xs text-white bg-black/60 border border-white/[0.06] rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500/50 transition-all cursor-pointer"
                  >
                    <option value="payment_success">Payment Success Receipt</option>
                    <option value="bay_allocated">Bay Allocation Notice</option>
                    <option value="ready_for_pickup">Ready for Pickup Alert</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={sendingTest}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 font-extrabold text-xs text-white shadow-lg shadow-emerald-500/10 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingTest ? "Sending Sandbox Alert..." : "Send Test WhatsApp Message"}
                </button>
              </form>

              {/* Status logs */}
              {testResponse && (
                <div className="p-3.5 rounded-xl bg-black/80 border border-white/[0.04] space-y-2 text-[10px] font-mono select-text max-h-36 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Status:</span>
                    <span className={`font-bold flex items-center gap-1 ${testResponse.status === "failed" ? "text-rose-400" : "text-emerald-400"}`}>
                      {testResponse.status === "failed" ? <AlertCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                      {testResponse.status?.toUpperCase() || "SUCCESS"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Mode:</span>
                    <span className="font-bold text-white uppercase">{testResponse.mode || "SANDBOX"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Recipient:</span>
                    <span className="text-white">{testResponse.to || testNumber}</span>
                  </div>
                  <div className="pt-1.5 border-t border-white/[0.04]">
                    <span className="text-gray-500 block mb-1">Payload Output:</span>
                    <pre className="text-[8px] leading-tight text-emerald-300 font-light overflow-x-auto">
                      {JSON.stringify(testResponse.response, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

            </div>
          </GlassCard>
        </div>

      </AnimatedContainer>
    </div>
  );
}
