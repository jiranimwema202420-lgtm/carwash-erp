"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useBooking, ServiceSelection } from "@/hooks/useBooking";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { 
  Car, 
  MapPin, 
  Home, 
  Phone, 
  User, 
  Sparkles, 
  CheckCircle2, 
  QrCode,
  ArrowRight,
  ArrowLeft,
  Clock,
  ShieldCheck,
  Receipt
} from "lucide-react";

// Mock detailing catalog
const AVAILABLE_SERVICES: ServiceSelection[] = [
  {
    id: "wash-1",
    name: "Signature Glow Wash",
    price: 1500,
    duration: "45 Mins",
    category: "wash",
    description: "Premium hand foam wash, interior vacuum, tire gloss, and windows shine."
  },
  {
    id: "wash-2",
    name: "Platinum Detail Restore",
    price: 7500,
    duration: "4 Hours",
    category: "wash",
    description: "Multi-stage wash + full paint decontamination + interior steam clean restoration."
  },
  {
    id: "parking-1",
    name: "Daily Express Pass (Bay A2)",
    price: 300,
    duration: "24 Hours",
    category: "parking",
    description: "Secure garage reservation slot with unlimited access scanners."
  },
  {
    id: "home-1",
    name: "Premium Steam Vacuum",
    price: 3500,
    duration: "Per Session",
    category: "home",
    description: "Deep steam carpet cleaning and leather rejuvenation at your doorstep."
  }
];

const TIME_SLOTS = ["08:00 AM", "10:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"];

export function BookingWizard() {
  const {
    step,
    selectedServices,
    setSelectedServices,
    selectedDate,
    setSelectedDate,
    selectedTimeSlot,
    setSelectedTimeSlot,
    customerName,
    setCustomerName,
    phoneNumber,
    setPhoneNumber,
    loading,
    bookingResult,
    resetBooking,
    handleNextStep,
    handlePrevStep,
    triggerBookingCheckout
  } = useBooking();

  const [activeCategory, setActiveCategory] = React.useState<"wash" | "parking" | "home">("wash");

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get("category") as "wash" | "parking" | "home";
      if (cat === "wash" || cat === "parking" || cat === "home") {
        setActiveCategory(cat);
      }
    }
  }, []);

  // Get next 5 days dynamically for selector
  const daysArray = React.useMemo(() => {
    const arr = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      arr.push({
        raw: d.toISOString().split("T")[0],
        dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: d.getDate(),
        month: d.toLocaleDateString("en-US", { month: "short" })
      });
    }
    return arr;
  }, []);

  const filteredServices = AVAILABLE_SERVICES.filter(
    (s) => s.category === activeCategory
  );

  return (
    <GlassCard interactive={false} className="max-w-xl w-full border border-white/5 bg-black/60 shadow-glass-glow select-none p-6 md:p-8">
      
      {/* Wizard Progress Bar */}
      {step < 5 && (
        <div className="mb-8 space-y-3">
          <div className="flex items-center justify-between text-[9px] text-gray-500 font-bold uppercase tracking-wider font-mono">
            <span>Progress timeline</span>
            <span>Step {step} of 4</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/[0.02] border border-white/[0.04] overflow-hidden relative">
            <motion.div
              style={{ width: `${(step / 4) * 100}%` }}
              className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full transition-all duration-300"
            />
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        
        {/* STEP 1: SERVICE PACKAGE SELECTION */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            className="space-y-6 text-left"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white tracking-wide">Select Detailing Package</h3>
              <p className="text-[10px] text-gray-500 font-light">Choose from our premium wash, parking, or home cleaning services.</p>
            </div>

            {/* Category Toggles */}
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-white/[0.01] border border-white/[0.04]">
              {[
                { name: "Car Wash", tab: "wash" as const, icon: Car },
                { name: "Parking Bay", tab: "parking" as const, icon: MapPin },
                { name: "Home Steam", tab: "home" as const, icon: Home }
              ].map((c) => {
                const Icon = c.icon;
                const isSelected = activeCategory === c.tab;
                
                return (
                  <button
                    key={c.tab}
                    type="button"
                    onClick={() => {
                      setActiveCategory(c.tab);
                      setSelectedServices([]);
                    }}
                    className={`py-3 flex flex-col items-center gap-1.5 rounded-xl transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white/[0.04] text-neon-cyan border border-white/[0.06] shadow-inner"
                        : "text-gray-500 hover:text-gray-300"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[9px] font-black uppercase tracking-wider">{c.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Service Lists Cards */}
            <div className="space-y-3.5 max-h-64 overflow-y-auto pr-1">
              {filteredServices.map((service) => {
                const isSelected = selectedServices.some((s) => s.id === service.id);
                return (
                  <div
                    key={service.id}
                    onClick={() => {
                      setSelectedServices((prev) => {
                        const exists = prev.some((s) => s.id === service.id);
                        if (exists) {
                          return prev.filter((s) => s.id !== service.id);
                        } else {
                          return [...prev, service];
                        }
                      });
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex items-start justify-between gap-4 text-left ${
                      isSelected 
                        ? "border-neon-cyan bg-neon-cyan/5 shadow-[0_0_15px_rgba(0,240,255,0.05)] animate-pulse-subtle"
                        : "border-white/[0.04] bg-black/40 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-bold text-white flex items-center gap-2">
                        {isSelected ? (
                          <span className="w-4 h-4 rounded bg-neon-cyan text-black flex items-center justify-center text-[9px] font-black shrink-0 shadow-[0_0_8px_#00f0ff]">✓</span>
                        ) : (
                          <span className="w-4 h-4 rounded border border-white/[0.2] hover:border-neon-cyan/50 shrink-0 transition-colors" />
                        )}
                        <span>{service.name}</span>
                        {service.id.includes("2") && (
                          <span className="text-[8px] font-black text-neon-cyan bg-neon-cyan/5 border border-neon-cyan/10 px-1.5 py-0.5 rounded uppercase">
                            Popular
                          </span>
                        )}
                      </h4>
                      <p className="text-[10px] text-gray-500 font-light leading-relaxed">{service.description}</p>
                    </div>

                    <div className="flex flex-col items-end shrink-0 leading-none">
                      <span className="text-xs font-extrabold text-white font-mono">KES {service.price}</span>
                      <span className="text-[8px] text-gray-600 font-medium mt-1.5 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-600" />
                        {service.duration}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <GradientButton
              onClick={handleNextStep}
              disabled={selectedServices.length === 0}
              variant="cyan"
              className="w-full h-11 text-xs font-bold shrink-0 cursor-pointer"
            >
              Continue to Schedule ({selectedServices.length} Selected)
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </GradientButton>
          </motion.div>
        )}

        {/* STEP 2: DATE & TIME SELECTION */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            className="space-y-6 text-left"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white tracking-wide">Schedule Detailing Appointment</h3>
              <p className="text-[10px] text-gray-500 font-light">Select your preferred date and time slot from our real-time schedule.</p>
            </div>

            {/* Date Pickers Grid */}
            <div className="space-y-2">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 block">Preferred Date</span>
              <div className="grid grid-cols-5 gap-2">
                {daysArray.map((day) => {
                  const isSelected = selectedDate === day.raw;
                  return (
                    <button
                      key={day.raw}
                      onClick={() => setSelectedDate(day.raw)}
                      className={`p-3 rounded-xl flex flex-col items-center gap-1 cursor-pointer transition-all duration-300 border ${
                        isSelected
                          ? "bg-white/[0.04] text-neon-cyan border-neon-cyan shadow-inner"
                          : "bg-black/40 text-gray-500 hover:text-white border-white/[0.04]"
                      }`}
                    >
                      <span className="text-[8px] font-black uppercase font-mono">{day.dayName}</span>
                      <span className="text-sm font-extrabold text-white leading-none">{day.dayNum}</span>
                      <span className="text-[7px] font-semibold text-gray-600 uppercase font-mono">{day.month}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot Picker Grid */}
            <div className="space-y-2.5">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 block">Available Time Slots</span>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const isSelected = selectedTimeSlot === slot;
                  // Simulating one busy slot
                  const isBusy = slot.includes("01:00");
                  
                  return (
                    <button
                      key={slot}
                      onClick={() => {
                        if (!isBusy) setSelectedTimeSlot(slot);
                      }}
                      disabled={isBusy}
                      className={`py-3 rounded-xl flex items-center justify-center font-mono text-[10px] font-bold transition-all border ${
                        isBusy 
                          ? "bg-white/[0.01] border-white/[0.01] text-gray-800 cursor-not-allowed opacity-30"
                          : isSelected
                          ? "bg-neon-cyan/5 text-neon-cyan border-neon-cyan"
                          : "bg-black/40 text-gray-400 hover:text-white border-white/[0.04]"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 mr-1" />
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nav controls */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <GradientButton
                variant="glass"
                onClick={handlePrevStep}
                className="h-11 text-xs font-bold shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Back
              </GradientButton>
              <GradientButton
                onClick={handleNextStep}
                disabled={!selectedDate || !selectedTimeSlot}
                variant="cyan"
                className="h-11 text-xs font-bold shrink-0 cursor-pointer"
              >
                Choose Schedule
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </GradientButton>
            </div>
          </motion.div>
        )}

        {/* STEP 3: CUSTOMER DETAILS & PRICE CALCULATOR */}
        {step === 3 && selectedServices.length > 0 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            className="space-y-6 text-left"
          >
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white tracking-wide">Confirm Detailing Session</h3>
              <p className="text-[10px] text-gray-500 font-light">Input your M-Pesa billing details and verify the complete breakdown calculator.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              
              {/* Form Input fields */}
              <div className="space-y-4">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 block border-b border-white/[0.03] pb-1.5">
                  Billing Information
                </span>

                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-gray-500">Customer Name</label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Jane Cooper"
                      className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Safaricom Phone */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-gray-500">M-Pesa Mobile Line</label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-gray-500 absolute left-3 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0712345678"
                      className="w-full h-10 pl-9 pr-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white/[0.01] border border-white/[0.04] text-[9px] text-gray-500 font-light flex items-start gap-2 leading-relaxed">
                  <ShieldCheck className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  Your transactions are strictly encrypted and processed securely via direct Safaricom STK Push API gateway boundaries.
                </div>
              </div>

              {/* Dynamic summary calculator */}
              <div className="space-y-4">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 block border-b border-white/[0.03] pb-1.5">
                  Pricing breakdown
                </span>

                {(() => {
                  const total = selectedServices.reduce((sum, s) => sum + s.price, 0);
                  return (
                    <>
                      <div className="p-4 rounded-2xl bg-[#050508]/60 border border-white/[0.02] space-y-3 font-mono text-[10px]">
                        <span className="text-[8px] font-bold text-gray-500 block border-b border-white/[0.02] pb-1.5">SELECTED PACKAGES:</span>
                        {selectedServices.map((s) => (
                          <div key={s.id} className="flex items-center justify-between text-white font-sans text-xs pb-1 border-b border-white/[0.02] last:border-0 last:pb-0">
                            <span className="truncate max-w-[150px] font-medium">{s.name}</span>
                            <span className="font-extrabold font-mono text-neon-cyan">KES {s.price}</span>
                          </div>
                        ))}

                        <div className="flex items-center justify-between text-gray-500 pt-2 border-t border-white/[0.03]">
                          <span>Base Fare (Net)</span>
                          <span>KES {Math.round(total * 0.84)}</span>
                        </div>

                        <div className="flex items-center justify-between text-gray-500">
                          <span>Government VAT (16%)</span>
                          <span>KES {Math.round(total * 0.16)}</span>
                        </div>

                        {activeCategory === "home" && (
                          <div className="flex items-center justify-between text-gray-500">
                            <span>Home travel fee</span>
                            <span className="text-neon-cyan">FREE Today</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-white/[0.04] pt-3 text-white font-bold">
                          <span className="flex items-center gap-1">
                            <Receipt className="w-3.5 h-3.5 text-gray-500" />
                            Total Billing KES
                          </span>
                          <span className="text-sm font-black text-neon-cyan font-mono">KES {total}</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-xl border border-white/[0.02] bg-[#050508]/30 flex flex-col gap-1.5">
                        <span className="text-[9px] font-bold text-gray-400 font-mono">SELECTED APPOINTMENT:</span>
                        <p className="text-[10px] text-gray-500 font-semibold leading-relaxed">
                          🗓 Date: <span className="text-white">{selectedDate}</span> <br />
                          ⏰ Time: <span className="text-white">{selectedTimeSlot}</span>
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>

            </div>

            {/* Nav controls */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <GradientButton
                variant="glass"
                onClick={handlePrevStep}
                className="h-11 text-xs font-bold shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Schedule
              </GradientButton>
              <GradientButton
                onClick={triggerBookingCheckout}
                disabled={!customerName || !phoneNumber || loading}
                variant="cyan"
                className="h-11 text-xs font-bold shrink-0 cursor-pointer"
              >
                Secure and Pay KES {selectedServices.reduce((sum, s) => sum + s.price, 0)}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </GradientButton>
            </div>
          </motion.div>
        )}

        {/* STEP 4: MPESA STK WAITING VIEW */}
        {step === 4 && selectedServices.length > 0 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="py-10 text-center flex flex-col items-center gap-6"
          >
            {/* Spinning phone pulse animation */}
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-neon-cyan/20 blur-md animate-ping" />
              <div className="w-16 h-16 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan">
                <Phone className="w-6 h-6 animate-bounce" />
              </div>
            </div>

            <div className="space-y-2 text-center max-w-sm">
              <h3 className="text-base font-bold text-white tracking-wide">Awaiting Payment Callback...</h3>
              <p className="text-[11px] text-gray-500 font-light leading-relaxed">
                An M-Pesa STK Push has been sent to Safaricom line <span className="text-white font-mono font-bold">{phoneNumber}</span>. <br />
                Please unlock your phone and input your M-Pesa PIN to approve the transaction of <span className="text-white font-bold">KES {selectedServices.reduce((sum, s) => sum + s.price, 0)}</span>.
              </p>
            </div>

            {/* Glowing bar */}
            <div className="w-36 h-1.5 bg-white/[0.04] rounded-full overflow-hidden relative mx-auto shadow-inner">
              <motion.div
                initial={{ left: "-100%" }}
                animate={{ left: "100%" }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                className="absolute top-0 bottom-0 w-1/3 bg-neon-cyan rounded-full shadow-[0_0_8px_#00f0ff]"
              />
            </div>
          </motion.div>
        )}

        {/* STEP 5: SUCCESS TICKET PRESENTATION */}
        {step === 5 && bookingResult && selectedServices.length > 0 && (
          <motion.div
            key="step5"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center flex flex-col items-center gap-6 py-4"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center justify-center gap-2">
                Detailing Appointment Secured!
                <Sparkles className="w-4 h-4 text-neon-cyan animate-pulse" />
              </h3>
              <p className="text-[9px] uppercase tracking-widest text-emerald-400 font-bold font-mono">
                M-Pesa Receipt: {bookingResult.payment.transactionId}
              </p>
            </div>

            {/* Glowing entry ticket code pass */}
            <div className="p-5 rounded-2xl bg-black border border-white/[0.04] w-48 h-48 flex items-center justify-center relative shadow-inner mx-auto group">
              <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-neon-cyan" />
              <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-neon-cyan" />
              <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-neon-cyan" />
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-neon-cyan" />
              
              <motion.div
                initial={{ rotate: -5, scale: 0.9 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                <QrCode className="w-32 h-32 text-white group-hover:text-neon-cyan transition-colors duration-300 stroke-[1.5]" />
              </motion.div>
            </div>

            <div className="space-y-2 text-xs text-gray-500 font-light leading-relaxed max-w-sm">
              <p>
                Name: <span className="font-semibold text-white">{customerName}</span> <br />
                Detailing: <span className="font-semibold text-neon-cyan">{selectedServices.map((s) => s.name).join(" + ")}</span> <br />
                Session: <span className="font-semibold text-white font-mono">{selectedDate} at {selectedTimeSlot}</span>
              </p>
              <p className="text-[8px] text-gray-600 font-medium bg-white/[0.01] border border-white/[0.03] p-2.5 rounded-lg">
                Your ticket pass QR is synchronized in the system database. Hold this code against Kamulu or Brookshine gate terminals for automatic gate barrier scans.
              </p>
            </div>

            <GradientButton
              type="button"
              variant="glass"
              className="w-full h-11 text-xs font-bold cursor-pointer"
              onClick={resetBooking}
            >
              Book Another Detailing Session
            </GradientButton>
          </motion.div>
        )}

      </AnimatePresence>
    </GlassCard>
  );
}

export default BookingWizard;
