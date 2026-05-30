"use client";

import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";

export default function PublicPricingPage() {
  const pricingTiers = [
    {
      name: "Standard Care",
      price: 1500, // KES
      duration: "Wash slot",
      description: "Ideal for daily/weekly single-wash detailing and quick parking reservations.",
      features: [
        "Signature Foam Hand Wash & Dry",
        "Full Interior Vacuum & Clean Windows",
        "Tire Dressing & Glossy Trim Dressing",
        "24-Hour Express Parking Spot Reserve",
        "Instant M-Pesa STK push checkout",
        "QR Ticket Entry Scanning"
      ],
      ctaText: "Get Standard Pass",
      popular: false,
      glowColor: "none" as const
    },
    {
      name: "Platinum Premium",
      price: 7500,
      duration: "Per Detail Session",
      description: "Our most sought-after detailing tier. Full-scale deep interior shampoo + exterior polish gloss enhancers.",
      features: [
        "Everything in Standard Care",
        "Deep Steam Shampoo Seats & Carpets",
        "Leather Cleaning & Conditioning",
        "Exterior Paint Decontamination & Polish",
        "Rain-Repellent Windshield Treatment",
        "Priority Parking Slot Reservation",
        "Smart App Push State Tracking"
      ],
      ctaText: "Get Platinum Ticket",
      popular: true,
      glowColor: "purple" as const
    },
    {
      name: "Elite Ceramic Shield",
      price: 25000,
      duration: "Full Treatment",
      description: "The ultimate quartz-glass nanotechnology paint preservation treatment. Includes full paint correction.",
      features: [
        "Everything in Platinum Premium",
        "9H Quartz Nano Ceramic Coating",
        "Multi-Year Paint Preservation Warranty",
        "Complete Machine Paint Correcting",
        "Ceramic Wheel & Glass Protection",
        "Weekly Executive Valet Parking pass",
        "24/7 dedicated account support"
      ],
      ctaText: "Secure Shield Coating",
      popular: false,
      glowColor: "cyan" as const
    }
  ];

  return (
    <div className="space-y-20 max-w-7xl mx-auto px-6 py-12 select-none relative">
      {/* Background glow flares */}
      <div className="absolute top-40 left-1/4 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-40 right-1/4 -z-10 w-[300px] h-[300px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Clear Billing"
          title="Transparent Pricing Packages"
          subtitle="No hidden fees. Localized M-Pesa transactions. Choose the tier that accommodates your vehicle's aesthetic needs."
        />
      </AnimatedContainer>

      {/* Pricing Cards Grid */}
      <AnimatedContainer type="scale" delay={0.15} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {pricingTiers.map((tier, index) => (
          <GlassCard
            key={index}
            glowColor={tier.glowColor}
            interactive={true}
            className="flex flex-col justify-between p-8 border border-white/[0.04] bg-white/[0.01] relative min-h-[550px]"
          >
            {/* Header portion */}
            <div className="space-y-6">
              {tier.popular && (
                <span className="absolute top-4 right-4 text-[8px] uppercase tracking-widest text-neon-purple font-extrabold bg-neon-purple/10 border border-neon-purple/20 px-2.5 py-1 rounded-full shadow-glass-purple-glow">
                  Most Popular
                </span>
              )}
              
              <div className="space-y-2 text-left">
                <h3 className="text-xl font-bold text-white tracking-wide">
                  {tier.name}
                </h3>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  {tier.description}
                </p>
              </div>

              {/* Pricing section */}
              <div className="flex items-baseline gap-1 text-left border-b border-white/[0.04] pb-6">
                <span className="text-xs font-bold text-gray-400">KES</span>
                <span className="text-4xl font-extrabold text-white font-mono leading-none">
                  {tier.price.toLocaleString("en-US")}
                </span>
                <span className="text-xs text-gray-500 font-medium ml-1">
                  / {tier.duration}
                </span>
              </div>

              {/* Features checkmarks list */}
              <ul className="space-y-3 text-left">
                {tier.features.map((feature, featIdx) => (
                  <li key={featIdx} className="flex items-start gap-2.5 text-xs text-gray-400 font-light">
                    <Check className="w-4 h-4 text-neon-cyan shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA action button */}
            <div className="pt-8 mt-auto w-full">
              <Link href="/bookings?category=wash" className="w-full block">
                <GradientButton
                  variant={tier.popular ? "purple" : tier.glowColor === "cyan" ? "cyan" : "glass"}
                  className="w-full h-11 text-xs font-bold cursor-pointer"
                >
                  {tier.ctaText}
                </GradientButton>
              </Link>
            </div>

          </GlassCard>
        ))}
      </AnimatedContainer>

      {/* Corporate custom pricing card */}
      <AnimatedContainer type="slide-up" delay={0.2} className="max-w-3xl mx-auto pt-10">
        <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-8 flex flex-col sm:flex-row items-center justify-between gap-8 text-left">
          <div className="space-y-2 max-w-md">
            <h3 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              Looking for custom multi-fleet rates?
            </h3>
            <p className="text-xs text-gray-500 font-light leading-relaxed">
              We provide monthly corporate plans for office park parking zones, custom detailing contracts for taxi fleets, and daily deep sanitization rounds for businesses.
            </p>
          </div>
          <GradientButton variant="glass" className="font-bold text-xs h-11 shrink-0 cursor-pointer">
            Contact Fleet Account
          </GradientButton>
        </GlassCard>
      </AnimatedContainer>

    </div>
  );
}
