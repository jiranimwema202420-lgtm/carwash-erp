"use client";

import React from "react";
import { Sparkles, Shield, Cpu, Users, Target, Clock } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";

export default function PublicAboutPage() {
  const coreValues = [
    {
      name: "Automotive Perfection",
      icon: Sparkles,
      description: "We employ strictly-vetted professional detailing artists, high-grade nanomolecular coatings, and clean-water steam extraction equipment."
    },
    {
      name: "Integrated Tech Convenience",
      icon: Cpu,
      description: "We replace paper ticketing with real-time app trackers, automated Safaricom M-Pesa paybill checkouts, and paperless QR entry passes."
    },
    {
      name: "Security & Trust Guaranteed",
      icon: Shield,
      description: "All parking structures are secured with encrypted QR terminal gate barriers. All deep home cleaners are fully background verified."
    }
  ];

  return (
    <div className="space-y-24 max-w-7xl mx-auto px-6 py-12 select-none relative">
      
      {/* Background radial glows */}
      <div className="absolute top-20 left-1/4 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 -z-10 w-[300px] h-[300px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Our Story"
          title="Fusing Aesthetics & Technology"
          subtitle="How AutoGlow Services transitioned from a local garage into Nairobi's premier on-demand facility care platform."
        />
      </AnimatedContainer>

      {/* Narrative grid section */}
      <AnimatedContainer type="scale" delay={0.12} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6 text-left">
          <h3 className="text-2xl font-bold text-white tracking-wide leading-tight">
            Setting the Standard in Nairobi
          </h3>
          <p className="text-xs text-gray-400 font-light leading-relaxed">
            Founded in 2024, AutoGlow Services set out to solve a core problem in urban local services: the lack of transparency, convenience, and technology integration. Booking a luxury detail wash, keeping tabs on en-route services, or reserving secure city parking often involved friction, manual scheduling, or paper invoicing.
          </p>
          <p className="text-xs text-gray-400 font-light leading-relaxed">
            We built a unified digital platform that brings enterprise-level organization to these local services. By integrating modern payment push networks like Safaricom M-Pesa and QR entry terminal locks, we give our clients absolute control over their bookings and scheduling directly through their mobile devices.
          </p>
        </div>

        {/* Quick core metrics glass cards */}
        <div className="grid grid-cols-2 gap-4 w-full">
          <GlassCard interactive={false} className="border border-white/[0.04] p-6 text-left">
            <Users className="w-5 h-5 text-neon-cyan mb-2" />
            <h4 className="text-xl font-black text-white font-mono leading-none">
              45+
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1 block">Certified Staff</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-6 text-left">
            <Target className="w-5 h-5 text-neon-purple mb-2" />
            <h4 className="text-xl font-black text-white font-mono leading-none">
              15K+
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1 block">Jobs Completed</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-6 text-left">
            <Clock className="w-5 h-5 text-neon-pink mb-2" />
            <h4 className="text-xl font-black text-white font-mono leading-none">
              45 Mins
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1 block">Average wash Time</span>
          </GlassCard>

          <GlassCard interactive={false} className="border border-white/[0.04] p-6 text-left">
            <Cpu className="w-5 h-5 text-white mb-2" />
            <h4 className="text-xl font-black text-white font-mono leading-none">
              100%
            </h4>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-1 block">Digital checking</span>
          </GlassCard>
        </div>
      </AnimatedContainer>

      {/* Values Cards Section */}
      <section className="space-y-8 text-center pt-10">
        <SectionHeading
          badge="Guiding Pillars"
          title="Our Foundation Values"
          subtitle="What prompts our attention to detail and shapes our product engineering."
          align="center"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {coreValues.map((value, idx) => {
            const ValueIcon = value.icon;
            return (
              <GlassCard
                key={idx}
                interactive={true}
                className="border border-white/[0.04] bg-white/[0.01] p-8 text-left space-y-4"
              >
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-neon-cyan w-max">
                  <ValueIcon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-white tracking-wide">
                  {value.name}
                </h4>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  {value.description}
                </p>
              </GlassCard>
            );
          })}
        </div>
      </section>

    </div>
  );
}
