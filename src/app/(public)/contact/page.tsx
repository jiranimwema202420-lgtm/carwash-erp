"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Phone, MapPin, Sparkles, Send, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { GradientButton } from "@/components/shared/GradientButton";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";

export default function PublicContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    }, 1500);
  };

  const coordinates = [
    {
      name: "Direct Phone Line",
      value: "+254 700 123 456",
      icon: Phone,
      description: "Call our customer operations team directly for fleet inquiries."
    },
    {
      name: "Corporate Email Support",
      value: "info@autoglow.co.ke",
      icon: Mail,
      description: "Reach our business accounts and partnership managers."
    },
    {
      name: "Physical Detailing Studio",
      value: "Near Brookshine School, Kamulu, Nairobi, Kenya",
      icon: MapPin,
      description: "Visit our main luxury detailing facility and secure parking zone near Brookshine School."
    }
  ];

  return (
    <div className="space-y-20 max-w-7xl mx-auto px-6 py-12 select-none relative">
      
      {/* Background ambient lighting */}
      <div className="absolute top-20 left-1/4 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 -z-10 w-[300px] h-[300px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Get in Touch"
          title="Connect with Our Studio"
          subtitle="Have questions about paint protection coatings, corporate parking passes, or deep home sweep cycles? Send us a ticket."
        />
      </AnimatedContainer>

      {/* Core Grid: Info Cards + Message Form */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
        
        {/* Left 2 Cols: Coordinates Cards */}
        <AnimatedContainer type="slide-up" delay={0.12} className="lg:col-span-2 space-y-6">
          {coordinates.map((item, idx) => {
            const Icon = item.icon;
            return (
              <GlassCard
                key={idx}
                interactive={true}
                className="border border-white/[0.04] bg-white/[0.01] p-6 text-left space-y-3 flex items-start gap-4"
              >
                <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-neon-cyan shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white tracking-wide">
                    {item.name}
                  </h4>
                  <span className="text-xs font-semibold text-neon-cyan block font-mono">
                    {item.value}
                  </span>
                  <p className="text-[11px] text-gray-500 font-light leading-relaxed pt-1">
                    {item.description}
                  </p>
                </div>
              </GlassCard>
            );
          })}
        </AnimatedContainer>

        {/* Right 3 Cols: Message Form Card */}
        <AnimatedContainer type="slide-up" delay={0.18} className="lg:col-span-3">
          <GlassCard interactive={false} glowColor="purple" className="border border-white/[0.04] bg-white/[0.01] p-8">
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6 text-left"
                >
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-wide">
                      Submit Customer Ticket
                    </h3>
                    <p className="text-xs text-gray-500 font-light mt-0.5">
                      We usually respond within two hours.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Your Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Email Address</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@co.ke"
                        className="w-full h-11 px-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold tracking-wider text-gray-500">Your Message</label>
                      <textarea
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Detail your request..."
                        className="w-full p-4 rounded-xl bg-white/[0.01] border border-white/[0.05] focus:border-neon-purple/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300 resize-none"
                      />
                    </div>

                    <GradientButton
                      type="submit"
                      variant="purple"
                      className="w-full h-11 font-bold text-xs cursor-pointer mt-2"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Delivering Ticket..." : "Deliver Ticket"}
                      <Send className="w-4 h-4 ml-1.5" />
                    </GradientButton>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="py-12 text-center flex flex-col items-center gap-6"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-white tracking-wide flex items-center justify-center gap-2">
                      Ticket Delivered!
                      <Sparkles className="w-4 h-4 text-neon-cyan animate-pulse" />
                    </h3>
                    <p className="text-xs text-gray-500 font-light max-w-xs mx-auto leading-relaxed">
                      Thank you for connecting with us. An operations administrator has received your message and will follow up shortly at **{email}**.
                    </p>
                  </div>

                  <GradientButton
                    type="button"
                    variant="glass"
                    className="font-bold text-xs h-11 px-6 cursor-pointer"
                    onClick={() => setSubmitted(false)}
                  >
                    Submit Another Ticket
                  </GradientButton>
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        </AnimatedContainer>

      </div>

      {/* 3. Interactive Location Map */}
      <AnimatedContainer type="slide-up" delay={0.24}>
        <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-6 space-y-4">
          <div className="flex items-start gap-4 mb-2 text-left">
            <div className="p-3 rounded-xl bg-neon-cyan/5 border border-neon-cyan/15 text-neon-cyan shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                AutoGlow Yard Location Studio
              </h3>
              <p className="text-xs text-gray-500 font-light mt-0.5">
                Located near Brookshine School, Kamulu, Nairobi, Kenya. Zoom in to trace route parameters.
              </p>
            </div>
          </div>

          {/* Frosted Border Map Container */}
          <div className="w-full h-80 rounded-2xl border border-white/[0.06] overflow-hidden relative shadow-inner">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15955.518608240409!2d37.0543200!3d-1.2435400!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f3fb8d49a0397%3A0xc4814d45d8b8a514!2sBrookshine%20School!5e0!3m2!1sen!2ske!4v1717012345678!5m2!1sen!2ske"
              width="100%"
              height="100%"
              style={{ border: 0, filter: "grayscale(80%) invert(90%) contrast(120%)" }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0"
            />
          </div>
        </GlassCard>
      </AnimatedContainer>

    </div>
  );
}
