"use client";

import React from "react";
import Link from "next/link";
import { 
  Car, 
  MapPin, 
  Home, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Waves, 
  Brush
} from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";

export default function PublicServicesPage() {
  const serviceCategories = [
    {
      categoryName: "Professional Auto Detailing",
      categoryBadge: "Car Detailing",
      categoryKey: "wash",
      categoryIcon: Car,
      description: "Premium foam washes, paint correction correction, ceramic nano coating protection, and full interior steam cleaning.",
      items: [
        {
          name: "Signature Glow Wash",
          price: 1500, // KES
          duration: "45 Mins",
          icon: Waves,
          description: "Multi-stage hand wash, clean wheels, tire dressing, interior vacuum, clean windows & spray wax.",
          popular: false
        },
        {
          name: "AutoGlow Platinum Detail",
          price: 7500,
          duration: "4 Hours",
          icon: Brush,
          description: "Signature wash + full interior deep restoration + paint decontamination & machine polish shine enhancer.",
          popular: true
        },
        {
          name: "Ceramic Nano Coating",
          price: 25000,
          duration: "1 Day",
          icon: Sparkles,
          description: "Multi-year quartz glass nano protection for paint, glass, and wheels. Complete paint correction included.",
          popular: true
        }
      ]
    },
    {
      categoryName: "Smart Parking Allocations",
      categoryBadge: "Parking Reserves",
      categoryKey: "parking",
      categoryIcon: MapPin,
      description: "Guaranteed premium parking reserves at our central Nairobi facilities. Integrated with instant encrypted QR gates.",
      items: [
        {
          name: "Daily Express Pass",
          price: 300,
          duration: "24 Hours",
          icon: MapPin,
          description: "Secure premium slot for one vehicle. Unlimited exit/entry within the active 24-hour cycle.",
          popular: false
        },
        {
          name: "Weekly Premium Pass",
          price: 1500,
          duration: "7 Days",
          icon: ShieldCheck,
          description: "Guaranteed reserved bay for one week. Real-time active slot trackers linked inside your mobile widget.",
          popular: true
        }
      ]
    },
    {
      categoryName: "Premium Home Cleaning",
      categoryBadge: "Cleaning Reserves",
      categoryKey: "home",
      categoryIcon: Home,
      description: "Deep upholstery steam vacuums, sanitizing sprays, and clinical room washes delivered by certified specialists.",
      items: [
        {
          name: "Upholstery Steam Clean",
          price: 3500,
          duration: "2 Hours",
          icon: Brush,
          description: "Deep steam shampoo for living room sofa sets or premium carpets. Sanitizing spray extraction included.",
          popular: false
        },
        {
          name: "Full House deep clean",
          price: 8500,
          duration: "5 Hours",
          icon: Sparkles,
          description: "Complete apartment deep sweep. Cleaning window profiles, floor extraction polish, and kitchen sanitization.",
          popular: true
        }
      ]
    }
  ];

  return (
    <div className="space-y-24 max-w-7xl mx-auto px-6 py-12 select-none relative">
      
      {/* Glow Backdrops */}
      <div className="absolute top-20 left-1/4 -z-10 w-[300px] h-[300px] bg-neon-cyan/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 -z-10 w-[300px] h-[300px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Service Menu"
          title="Our Premium Operations"
          subtitle="Discover highly specialized services backed by digital conveniency. Reserve treatments, pay securely via M-Pesa, and scan your way in."
        />
      </AnimatedContainer>

      {/* Categories Mapping */}
      {serviceCategories.map((category, catIdx) => {
        const CategoryIcon = category.categoryIcon;

        return (
          <div key={catIdx} className="space-y-8 border-b border-white/[0.04] pb-16 last:border-b-0 last:pb-0">
            
            {/* Category Header */}
            <div className="flex flex-col md:flex-row md:items-center gap-6 justify-between max-w-4xl">
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.04] text-neon-cyan shrink-0">
                  <CategoryIcon className="w-6 h-6" />
                </div>
                <div className="space-y-2 text-left">
                  <span className="text-[10px] uppercase tracking-widest text-neon-cyan font-extrabold bg-neon-cyan/5 border border-neon-cyan/20 px-2.5 py-0.5 rounded-full w-max">
                    {category.categoryBadge}
                  </span>
                  <h3 className="text-2xl font-bold text-white tracking-wide">
                    {category.categoryName}
                  </h3>
                  <p className="text-xs text-gray-400 font-light leading-relaxed">
                    {category.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {category.items.map((item, itemIdx) => {
                const ItemIcon = item.icon;

                return (
                  <Link
                    key={itemIdx}
                    href={`/bookings?category=${category.categoryKey}`}
                    className="block cursor-pointer group/card"
                  >
                    <GlassCard
                      glowColor={item.popular ? "purple" : "none"}
                      interactive={true}
                      className="flex flex-col justify-between min-h-[240px] border border-white/[0.04] bg-white/[0.01] transition-all group-hover/card:border-neon-cyan/20 h-full"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-neon-cyan group-hover/card:text-neon-cyan group-hover/card:bg-white/[0.08] transition-all duration-300">
                            <ItemIcon className="w-5 h-5" />
                          </div>
                          {item.popular && (
                            <span className="text-[8px] uppercase tracking-widest text-neon-purple font-extrabold bg-neon-purple/10 border border-neon-purple/20 px-2.5 py-1 rounded-full shadow-glass-purple-glow">
                              Most Booked
                            </span>
                          )}
                        </div>

                        <div className="space-y-2 text-left">
                          <h4 className="text-base font-bold text-white tracking-wide group-hover/card:text-neon-cyan transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs text-gray-400 font-light leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.04]">
                        <div className="flex items-center gap-1.5 text-[10px] text-gray-500 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{item.duration}</span>
                        </div>

                        <div className="flex items-baseline gap-1">
                          <span className="text-[10px] text-gray-500 font-bold">KES</span>
                          <span className="text-xl font-extrabold text-white font-mono leading-none">
                            {item.price.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
                );
              })}
            </div>

          </div>
        );
      })}

    </div>
  );
}
