"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, Heart } from "lucide-react";

const TwitterIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const GithubIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

export function PublicFooter() {
  const footerLinks = {
    services: [
      { name: "Signature Glow Wash", href: "/services" },
      { name: "Smart Parking Allocation", href: "/services" },
      { name: "Premium Home Cleaning", href: "/services" },
      { name: "Ceramic Nano Coating", href: "/services" }
    ],
    company: [
      { name: "Our Agency Story", href: "/about" },
      { name: "Active Detailing Queue", href: "/dashboard" },
      { name: "Service Preferences", href: "/dashboard/settings" },
      { name: "System FAQs", href: "/faq" }
    ],
    contact: [
      { name: "info@autoglow.co.ke", href: "mailto:info@autoglow.co.ke" },
      { name: "+254 700 123 456", href: "tel:+254700123456" },
      { name: "Nairobi Headquarters", href: "/contact" },
      { name: "Support Center", href: "/contact" }
    ]
  };

  const socialIcons = [TwitterIcon, LinkedinIcon, GithubIcon];

  return (
    <footer className="relative overflow-hidden bg-[#030303] border-t border-white/5 select-none pt-20 pb-10">
      {/* Decorative Bottom Neon Flare */}
      <div className="absolute -bottom-60 -right-60 -z-10 w-96 h-96 bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-60 -left-60 -z-10 w-96 h-96 bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
        
        {/* Brand Col */}
        <div className="lg:col-span-2 space-y-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-glass-glow shadow-[0_0_12px_rgba(0,240,255,0.2)]">
              <Sparkles className="w-4.5 h-4.5 text-black stroke-[2.5]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold text-sm tracking-wider uppercase bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                AutoGlow
              </span>
              <span className="text-[9px] text-neon-cyan font-bold tracking-widest uppercase">
                Services
              </span>
            </div>
          </Link>

          <p className="text-xs text-gray-400 font-light leading-relaxed max-w-sm">
            Setting the standard for modern automotive care, smart parking solutions, and premium home cleaning in Kenya. Powered by state-of-the-art technological interfaces.
          </p>

          <div className="flex items-center gap-3">
            {socialIcons.map((Icon, idx) => (
              <a
                key={idx}
                href="#"
                className="w-8 h-8 rounded-lg bg-white/[0.02] border border-white/[0.04] text-gray-500 hover:text-white hover:border-white/10 flex items-center justify-center transition-all"
              >
                <Icon />
              </a>
            ))}
          </div>
        </div>

        {/* Index Links Grid */}
        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Pillars
          </h4>
          <ul className="space-y-2.5">
            {footerLinks.services.map((link, idx) => (
              <li key={idx}>
                <Link href={link.href} className="text-xs text-gray-500 hover:text-white font-light flex items-center gap-1 group transition-colors">
                  {link.name}
                  <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Operations
          </h4>
          <ul className="space-y-2.5">
            {footerLinks.company.map((link, idx) => (
              <li key={idx}>
                <Link href={link.href} className="text-xs text-gray-500 hover:text-white font-light flex items-center gap-1 group transition-colors">
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">
            Connect
          </h4>
          <ul className="space-y-2.5">
            {footerLinks.contact.map((link, idx) => (
              <li key={idx}>
                <a href={link.href} className="text-xs text-gray-500 hover:text-white font-light flex items-center gap-1 transition-colors">
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

      </div>

      {/* Copyright row */}
      <div className="max-w-7xl mx-auto px-6 border-t border-white/[0.04] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-gray-600 font-medium">
        <span>
          &copy; {new Date().getFullYear()} AutoGlow Services Ltd. All rights reserved.
        </span>
        <span className="flex items-center gap-1">
          Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" /> in Nairobi, Kenya.
        </span>
      </div>

    </footer>
  );
}

export default PublicFooter;
