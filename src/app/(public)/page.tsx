"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Car, 
  MapPin, 
  Home, 
  Sparkles, 
  QrCode, 
  Smartphone, 
  CreditCard,
  CalendarDays,
  Clock, 
  Star, 
  ArrowRight,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { PublicBookingCard } from "@/components/public/BookingCard";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { SectionHeading } from "@/components/shared/SectionHeading";

export default function PublicLandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100, damping: 15 } }
  } as const;

  return (
    <div className="space-y-32 pb-24 overflow-hidden relative w-full">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-10 pb-20 select-none">
        
        {/* Animated Background Glowing Orbs */}
        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-1/4 w-[400px] h-[400px] bg-neon-cyan/10 blur-[120px] rounded-full animate-float" />
          <div className="absolute bottom-20 right-1/4 w-[450px] h-[450px] bg-neon-purple/5 blur-[150px] rounded-full animate-glow" style={{ animationDelay: "2s" }} />
        </div>

        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 flex flex-col items-start text-left space-y-6"
          >
            <motion.span 
              variants={itemVariants}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan shadow-glass-glow shadow-[0_0_12px_rgba(0,240,255,0.08)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Revolutionizing Facility Care & Parking
            </motion.span>

            <motion.h1 
              variants={itemVariants}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1] font-sans"
            >
              Premium Local <br />
              <span className="text-gradient-neon">Services on Demand</span>
            </motion.h1>

            <motion.p 
              variants={itemVariants}
              className="text-sm md:text-base text-gray-400 font-light max-w-lg leading-relaxed"
            >
              Discover Nairobi’s premium auto detailing, parking reservation, and home deep cleaning platform. Get real-time tracking, QR tickets, and instant M-Pesa push checkouts in one unified system.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="flex flex-wrap gap-4 pt-2"
            >
              <Link href="/services">
                <GradientButton variant="cyan" className="font-bold text-xs h-11 cursor-pointer">
                  Explore Services
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </GradientButton>
              </Link>
              <Link href="/about">
                <GradientButton variant="glass" className="font-bold text-xs h-11 cursor-pointer">
                  Our Agency Story
                </GradientButton>
              </Link>
            </motion.div>

            {/* Quick Hero Floating Stats */}
            <motion.div 
              variants={itemVariants}
              className="grid grid-cols-3 gap-6 pt-10 border-t border-white/[0.04] w-full max-w-md"
            >
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white font-mono leading-none flex items-baseline">
                  4.9<span className="text-neon-cyan text-sm ml-0.5">★</span>
                </span>
                <span className="text-[10px] text-gray-500 font-medium mt-1 uppercase tracking-wider">Client Rating</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white font-mono leading-none">
                  15K+
                </span>
                <span className="text-[10px] text-gray-500 font-medium mt-1 uppercase tracking-wider">Orders Filled</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white font-mono leading-none">
                  99%
                </span>
                <span className="text-[10px] text-gray-500 font-medium mt-1 uppercase tracking-wider">Time Accuracy</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Hero Right: Booking Widget */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 80, damping: 15, delay: 0.2 }}
            className="lg:col-span-5 flex items-center justify-center w-full"
          >
            <PublicBookingCard />
          </motion.div>

        </div>
      </section>

      {/* 2. SERVICE SHOWCASE */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none">
        <SectionHeading
          badge="Brand Showroom"
          title="Our Three Service Pillars"
          subtitle="Explore highly professional, specialized treatments backed by modern convenience."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {/* Car Wash Detail card */}
          <Link href="/bookings?category=wash" className="block cursor-pointer group/card">
            <GlassCard glowColor="cyan" className="flex flex-col justify-between min-h-[300px] border border-white/[0.04] p-8 h-full transition-all group-hover/card:border-neon-cyan/20">
              <div className="space-y-6">
                <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 w-max group-hover/card:bg-cyan-500/20 group-hover/card:text-neon-cyan transition-all duration-300">
                  <Car className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white tracking-wide group-hover/card:text-neon-cyan transition-colors">
                    Car Detailing & Wash
                  </h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed">
                    Treat your vehicle to our signature steam cleans, multi-stage hand washes, machine polish gloss enhancers, and nano-ceramic coatings.
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-neon-cyan flex items-center gap-1 hover:gap-1.5 transition-all mt-6 group">
                Initiate wash order
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GlassCard>
          </Link>

          {/* Parking spot card */}
          <Link href="/bookings?category=parking" className="block cursor-pointer group/card">
            <GlassCard glowColor="purple" className="flex flex-col justify-between min-h-[300px] border border-white/[0.04] p-8 h-full transition-all group-hover/card:border-neon-purple/20">
              <div className="space-y-6">
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-max group-hover/card:bg-emerald-500/20 group-hover/card:text-neon-purple transition-all duration-300">
                  <MapPin className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white tracking-wide group-hover/card:text-neon-purple transition-colors">
                    Smart Parking Reservations
                  </h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed">
                    Reserve a guaranteed premium parking slot at our facilities. Instantly outputs an encrypted QR ticket to scan at our smart barrier checkpoints.
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-neon-purple flex items-center gap-1 hover:gap-1.5 transition-all mt-6 group">
                Reserve parking slot
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GlassCard>
          </Link>

          {/* Home Cleaning card */}
          <Link href="/bookings?category=home" className="block cursor-pointer group/card">
            <GlassCard glowColor="purple" className="flex flex-col justify-between min-h-[300px] border border-white/[0.04] p-8 h-full transition-all group-hover/card:border-neon-pink/20">
              <div className="space-y-6">
                <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 w-max group-hover/card:bg-purple-500/20 group-hover/card:text-neon-pink transition-all duration-300">
                  <Home className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-white tracking-wide group-hover/card:text-neon-pink transition-colors">
                    Premium Home Cleaning
                  </h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed">
                    High-fidelity upholstery deep steam-shampoos, sanitize room sweeps, and carpet extraction cleaning delivered by background-verified specialists.
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-neon-pink flex items-center gap-1 hover:gap-1.5 transition-all mt-6 group">
                Schedule home vacuum
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </GlassCard>
          </Link>
        </div>
      </section>

      {/* 3. FEATURES GRID */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-96 h-96 bg-neon-cyan/5 blur-[130px] rounded-full pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHeading
              badge="Next-Gen Capabilities"
              title="Modern Operational Engineering"
              subtitle="Say goodbye to legacy bookings. AutoGlow integrates real-time trackers and localized payment checkouts directly inside your phone."
              className="mb-6"
            />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-neon-cyan" />
                  <h4 className="text-sm font-bold text-white tracking-wide">Realtime Tracker</h4>
                </div>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  Track the stage of your wash detail or the active window of your parking slot with live state progress bars.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-neon-purple" />
                  <h4 className="text-sm font-bold text-white tracking-wide">QR Ticket Scanning</h4>
                </div>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  Instant, paperless entry verification tickets delivered straight to your email. Show at our terminals for smart scan validation.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-neon-pink" />
                  <h4 className="text-sm font-bold text-white tracking-wide">M-Pesa Checkout</h4>
                </div>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  Integrated with Safaricom M-Pesa. Receive secure, automated STK push notifications for instant invoice completions.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-white" />
                  <h4 className="text-sm font-bold text-white tracking-wide">Smart Scheduler</h4>
                </div>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  Reschedule detailing slots, sync times to your personal calendar apps, and adjust slots effortlessly.
                </p>
              </div>
            </div>
          </div>

          {/* Feature Showcase Graphics GlassCard */}
          <div className="flex items-center justify-center">
            <GlassCard interactive={false} glowColor="purple" className="border border-white/5 bg-white/[0.01] p-8 max-w-md w-full relative">
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[8px] text-emerald-400 font-black uppercase tracking-wider animate-pulse">
                <ShieldCheck className="w-3.5 h-3.5" />
                Protected Gateways
              </div>

              <div className="space-y-6 pt-4">
                <div className="space-y-2">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Facility State</span>
                  <div className="h-2 w-full bg-white/[0.04] rounded-full overflow-hidden relative">
                    <div className="absolute top-0 bottom-0 left-0 w-3/4 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full" />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-400 font-semibold">
                    <span>Foam detailing</span>
                    <span className="text-neon-cyan">75% Complete</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-white/[0.04] bg-black/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <QrCode className="w-8 h-8 text-neon-cyan stroke-[1.5]" />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white">QR Parking Ticket</span>
                      <span className="text-[9px] text-gray-500">Scan at smart barrier checkpoint</span>
                    </div>
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-wider text-neon-cyan bg-neon-cyan/5 border border-neon-cyan/20 px-2 py-1 rounded-lg">
                    Ready
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none text-center">
        <SectionHeading
          badge="Seamless Flow"
          title="Three Steps to Luxury Care"
          subtitle="How to secure auto wash, parking spots, or deep cleaning within seconds."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12 relative">
          
          {/* Connector dashed line (only for desktop) */}
          <div className="hidden md:block absolute top-[68px] left-[15%] right-[15%] -z-10 h-0.5 border-t-2 border-dashed border-white/5" />

          {/* Step 1 */}
          <div className="flex flex-col items-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/[0.04] text-neon-cyan flex items-center justify-center font-black text-lg shadow-glass-glow shadow-[0_0_15px_rgba(0,240,255,0.05)]">
              01
            </div>
            <h4 className="text-base font-bold text-white tracking-wide">Select Treatment</h4>
            <p className="text-xs text-gray-500 font-light leading-relaxed max-w-xs">
              Select car wash detail, parking reservation, or home steam sweep from the booking engine.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/[0.04] text-neon-purple flex items-center justify-center font-black text-lg shadow-glass-purple-glow">
              02
            </div>
            <h4 className="text-base font-bold text-white tracking-wide">M-Pesa Validation</h4>
            <p className="text-xs text-gray-500 font-light leading-relaxed max-w-xs">
              Complete the secure M-Pesa STK Push checkout request directly on your mobile device.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/[0.02] border border-white/[0.04] text-neon-pink flex items-center justify-center font-black text-lg shadow-inner">
              03
            </div>
            <h4 className="text-base font-bold text-white tracking-wide">Access QR Ticket</h4>
            <p className="text-xs text-gray-500 font-light leading-relaxed max-w-xs">
              Instantly scan your QR code ticket at facility entrances or present it to our service technicians.
            </p>
          </div>

        </div>
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none">
        <SectionHeading
          badge="Client Voice"
          title="Stellar Detailing Reviews"
          subtitle="Hear from Nairobi's tech founders, vehicle collectors, and luxury homeowners."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {/* Card 1 */}
          <GlassCard className="border border-white/[0.04] p-6 space-y-4 flex flex-col justify-between bg-white/[0.01]">
            <div className="space-y-3">
              <div className="flex items-center gap-1 text-neon-cyan">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-neon-cyan" />
                ))}
              </div>
              <p className="text-xs text-gray-400 font-light leading-relaxed">
                &quot;The paint correction and ceramic nanoshield are incredible. My Porsche GT3 looks absolutely showroom-perfect. Having real-time tracking is a game-changer!&quot;
              </p>
            </div>
            <div className="flex items-center gap-3 border-t border-white/[0.04] pt-4">
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center font-bold text-[10px] text-neon-cyan border border-cyan-500/20">
                KM
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xs font-bold text-white">Kevin Mwangi</span>
                <span className="text-[9px] text-gray-500">Porsche Owner, Collector</span>
              </div>
            </div>
          </GlassCard>

          {/* Card 2 */}
          <GlassCard glowColor="purple" className="border border-white/[0.04] p-6 space-y-4 flex flex-col justify-between bg-white/[0.01]">
            <div className="space-y-3">
              <div className="flex items-center gap-1 text-neon-purple">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-neon-purple" />
                ))}
              </div>
              <p className="text-xs text-gray-400 font-light leading-relaxed">
                &quot;I book parking spots at their Kamulu facility twice a week. The QR ticketing gate scans flawlessly. Best tech convenience in the city!&quot;
              </p>
            </div>
            <div className="flex items-center gap-3 border-t border-white/[0.04] pt-4">
              <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center font-bold text-[10px] text-neon-purple border border-purple-500/20">
                AW
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xs font-bold text-white">Alice Wanjiru</span>
                <span className="text-[9px] text-gray-500">Tech Co-founder</span>
              </div>
            </div>
          </GlassCard>

          {/* Card 3 */}
          <GlassCard className="border border-white/[0.04] p-6 space-y-4 flex flex-col justify-between bg-white/[0.01]">
            <div className="space-y-3">
              <div className="flex items-center gap-1 text-neon-cyan">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-neon-cyan" />
                ))}
              </div>
              <p className="text-xs text-gray-400 font-light leading-relaxed">
                &quot;The premium home deep steam clean refresh is pristine. Background-verified team arrived on time, vacuums are clinical, and M-Pesa push payment is so smooth.&quot;
              </p>
            </div>
            <div className="flex items-center gap-3 border-t border-white/[0.04] pt-4">
              <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center font-bold text-[10px] text-neon-cyan border border-cyan-500/20">
                DO
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xs font-bold text-white">David Ochieng</span>
                <span className="text-[9px] text-gray-500">Homeowner, Kamulu</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* 6. PRICING PREVIEW */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none text-center">
        <SectionHeading
          badge="Clear Rates"
          title="Transparent Micro Packages"
          subtitle="Unmatched rates for premium local solutions. Choose the package that suits your agenda."
          align="center"
        />

        <div className="max-w-3xl mx-auto mt-12 relative">
          {/* Light glows */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-80 h-80 bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

          <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-8 flex flex-col sm:flex-row items-center justify-between gap-8 text-left">
            <div className="space-y-2 max-w-md">
              <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                Need more custom detailing options?
              </h3>
              <p className="text-xs text-gray-500 font-light leading-relaxed">
                We offer tailored rates for multi-fleet packages, custom cleaning scopes, and monthly corporate parking passes. Explore our transparent tiers.
              </p>
            </div>

            <Link href="/pricing" className="shrink-0">
              <GradientButton variant="purple" className="font-bold text-xs h-11 cursor-pointer">
                View Full Pricing Tiers
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </GradientButton>
            </Link>
          </GlassCard>
        </div>
      </section>

      {/* 7. MOBILE APP CTA */}
      <section className="max-w-7xl mx-auto px-6 w-full select-none">
        <GlassCard glowColor="purple" interactive={false} className="border border-white/5 bg-[#08080c] relative overflow-hidden py-16 px-8 md:px-16 flex flex-col md:flex-row items-center justify-between gap-12 rounded-[32px]">
          {/* Background graphics */}
          <div className="absolute inset-0 bg-gradient-to-tr from-neon-cyan/5 via-transparent to-neon-purple/5 -z-10 pointer-events-none" />

          <div className="space-y-6 max-w-xl text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-neon-purple/10 border border-neon-purple/20 text-neon-purple shadow-glass-purple-glow">
              <Smartphone className="w-3.5 h-3.5" />
              AutoGlow Mobile Application
            </span>

            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Aesthetics Care, <span className="text-gradient-cyan-blue">Packed inside Your Pocket</span>
            </h2>

            <p className="text-xs text-gray-400 font-light leading-relaxed">
              Reserving detailing, daily parking zones, or office cleaning has never been this seamless. Get push trackers, QR tickets on lockscreen widgets, and one-click M-Pesa STK Push checkouts directly through our premium mobile app.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a href="#" className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-black border border-white/10 hover:border-white/20 hover:bg-white/[0.02] text-white transition-all">
                <Smartphone className="w-5 h-5 text-neon-cyan" />
                <div className="flex flex-col leading-none text-left">
                  <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider">Download on the</span>
                  <span className="text-xs font-bold mt-1">App Store</span>
                </div>
              </a>

              <a href="#" className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-black border border-white/10 hover:border-white/20 hover:bg-white/[0.02] text-white transition-all">
                <QrCode className="w-5 h-5 text-neon-purple" />
                <div className="flex flex-col leading-none text-left">
                  <span className="text-[8px] text-gray-500 font-semibold uppercase tracking-wider">Get it on</span>
                  <span className="text-xs font-bold mt-1">Google Play</span>
                </div>
              </a>
            </div>
          </div>

          {/* Smartphone graphics mockup panel */}
          <div className="flex items-center justify-center shrink-0 w-64 h-80 rounded-[32px] bg-black border-4 border-white/10 shadow-glass relative p-6 group overflow-hidden">
            {/* Screen glowing bezel */}
            <div className="absolute inset-0 rounded-[28px] bg-gradient-to-b from-cyan-500/10 via-transparent to-purple-500/10 opacity-60 pointer-events-none" />
            
            {/* Camera notch mockup */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-14 h-4 bg-white/10 rounded-full" />
            
            {/* Phone Screen Mockup Content */}
            <div className="space-y-4 pt-4 w-full flex flex-col justify-between h-full">
              <div className="space-y-2">
                <div className="h-6 w-3/4 bg-white/[0.05] rounded-lg border border-white/[0.05] flex items-center justify-between px-2 text-[8px] text-gray-400">
                  <span>AutoGlow Portal</span>
                  <Sparkles className="w-2.5 h-2.5 text-neon-cyan" />
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1.5 text-left">
                  <span className="text-[7px] text-gray-500 font-extrabold uppercase tracking-widest">Detailer tracking</span>
                  <div className="h-1.5 w-full bg-white/[0.04] rounded-full relative overflow-hidden">
                    <div className="absolute top-0 bottom-0 left-0 w-3/5 bg-neon-cyan" />
                  </div>
                  <div className="flex items-center justify-between text-[7px] text-gray-400">
                    <span>En-Route</span>
                    <span className="text-neon-cyan font-bold">12 mins away</span>
                  </div>
                </div>
              </div>

              {/* Bottom scan trigger */}
              <div className="py-2 flex items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 border border-white/10 text-[9px] font-bold text-black cursor-pointer">
                Scan ticket QR
              </div>
            </div>
          </div>

        </GlassCard>
      </section>

    </div>
  );
}
