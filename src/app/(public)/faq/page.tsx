"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, HelpCircle } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";

interface FAQItemProps {
  question: string;
  answer: string;
}

function FAQAccordionItem({ question, answer }: FAQItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-white/[0.04] py-4 text-left">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3.5 text-left text-sm font-bold text-white hover:text-neon-cyan transition-colors cursor-pointer select-none"
      >
        <span>{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-gray-500"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="text-xs text-gray-400 font-light leading-relaxed pb-4 max-w-3xl">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PublicFAQPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | "wash" | "parking" | "payments">("all");

  const faqs = [
    {
      category: "wash",
      question: "What is paint decontamination and paint correction?",
      answer: "Paint decontamination removes bonded pollutants like road tar, iron filings, and overspray using clay bars. Paint correction is a machine polishing process that removes micro-swirls, scratches, and oxidation, restoring a highly reflective, perfect paint gloss before applying coatings."
    },
    {
      category: "wash",
      question: "How long does a Ceramic Nano Coating treatment take?",
      answer: "Elite Ceramic Nano Coating is a comprehensive process that takes approximately 1 day. This includes a full paint decontaminating clay wash, multi-stage machine paint correction, degreasing, nano quartz-glass layer applications, and overnight molecular curing in our garage studio."
    },
    {
      category: "parking",
      question: "How does the QR-ticketing smart parking reservation work?",
      answer: "When you reserve a slot, our system assigns a bay and instantly generates an encrypted QR ticket (sent to your phone/email). Simply hold the QR ticket in front of the scanner at our smart facility barrier checkpoints. The gate will read it and lift automatically, mapping your entry time to the portal tracker."
    },
    {
      category: "parking",
      question: "Can I extend my parking reservation session?",
      answer: "Yes, you can extend your active parking reserves directly through the digital dashboard settings or quick booking card. Select your slot, input the M-Pesa STK payment validation, and your QR ticket active window will update reactively."
    },
    {
      category: "payments",
      question: "Is M-Pesa payment fully automated?",
      answer: "Yes, our payment system is integrated with the Safaricom M-Pesa API. Inputting your number triggers an automated STK Push push PIN pop-up directly on your phone screen. Confirming with your M-Pesa PIN completes the booking reactively, generating your QR ticket on-screen instantly."
    },
    {
      category: "payments",
      question: "What is your ticket cancellation and refund policy?",
      answer: "Appointments can be fully cancelled or rescheduled up to two hours prior to the slot. Simply click the cancel button next to the ticket in your portal list. Rescheduled tickets retain full value. Cancelled reservations are refunded directly to the originating M-Pesa wallet."
    }
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCategory = activeCategory === "all" || faq.category === activeCategory;
    if (!matchesCategory) return false;

    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-16 max-w-4xl mx-auto px-6 py-12 select-none relative">
      
      {/* Background glow flares */}
      <div className="absolute top-20 left-1/4 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 -z-10 w-[300px] h-[300px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Portal Support"
          title="Frequently Asked Questions"
          subtitle="Find answers to common questions about auto detailing paint correction, QR codes parking gate scanning, and automated M-Pesa validation."
        />
      </AnimatedContainer>

      {/* Search Input Bar & Category Pill Tabs */}
      <AnimatedContainer type="fade" delay={0.12} className="space-y-6">
        {/* Search Bar */}
        <div className="relative group max-w-md">
          <Search className="w-4.5 h-4.5 text-gray-500 group-focus-within:text-neon-cyan absolute left-4 transition-colors duration-300 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type your question keyword..."
            className="w-full h-11 pl-11 pr-4 rounded-xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/[0.05] focus:border-neon-cyan/50 text-xs text-white placeholder-gray-600 focus:outline-none transition-all duration-300 shadow-inner"
          />
        </div>

        {/* Tab filters */}
        <div className="flex flex-wrap items-center gap-2 p-1 rounded-2xl bg-white/[0.01] border border-white/[0.04] max-w-md">
          {(["all", "wash", "parking", "payments"] as const).map((tab) => {
            const labels = {
              all: "All FAQs",
              wash: "Detailing",
              parking: "Parking",
              payments: "Payments"
            };

            return (
              <button
                key={tab}
                onClick={() => setActiveCategory(tab)}
                className={`px-4 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeCategory === tab
                    ? "bg-white/[0.04] text-neon-cyan border border-white/[0.06]"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>
      </AnimatedContainer>

      {/* FAQ Lists Card */}
      <AnimatedContainer type="slide-up" delay={0.18}>
        <GlassCard interactive={false} className="border border-white/[0.04] bg-white/[0.01] p-8">
          <div className="space-y-2">
            {filteredFaqs.map((faq, index) => (
              <FAQAccordionItem
                key={index}
                question={faq.question}
                answer={faq.answer}
              />
            ))}

            {filteredFaqs.length === 0 && (
              <div className="py-12 text-center flex flex-col items-center justify-center text-gray-500">
                <HelpCircle className="w-8 h-8 text-gray-600 stroke-[1.5] mb-2" />
                <span className="text-sm font-semibold">No questions found</span>
                <span className="text-xs text-gray-600 font-light mt-0.5">Try searching with a different keyword.</span>
              </div>
            )}
          </div>
        </GlassCard>
      </AnimatedContainer>

    </div>
  );
}
