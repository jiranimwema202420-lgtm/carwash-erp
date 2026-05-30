"use client";

import React from "react";
import { useStore, ServiceDetail } from "@/store/useStore";
import { useRole } from "@/hooks/useRole";
import { GlassCard } from "@/components/shared/GlassCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { AnimatedContainer } from "@/components/shared/AnimatedContainer";
import { formatCurrency } from "@/lib/utils";
import { Sparkles, Shield, Clock, Waves, Brush, Edit2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ServicesCatalogPage() {
  const { services, updateServicePrice } = useStore();
  const { isAdmin } = useRole();
  const [editingService, setEditingService] = React.useState<ServiceDetail | null>(null);
  const [newPrice, setNewPrice] = React.useState<string>("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "wash":
        return <Waves className="w-5 h-5 text-sky-400" />;
      case "interior":
        return <Brush className="w-5 h-5 text-amber-400" />;
      case "ceramic":
        return <Shield className="w-5 h-5 text-emerald-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-purple-400" />;
    }
  };

  const handleEditClick = (service: ServiceDetail) => {
    setEditingService(service);
    setNewPrice(service.price.toString());
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const priceNum = parseFloat(newPrice);
    if (isNaN(priceNum) || priceNum < 0) {
      return;
    }
    setIsSubmitting(true);
    try {
      await updateServicePrice(editingService.id, priceNum);
      setEditingService(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <AnimatedContainer type="slide-up" delay={0.05}>
        <SectionHeading
          badge="Service Menu"
          title="Premium Aesthetic Packages"
          subtitle="Explore our advanced multi-stage paint correction, nano ceramic glass coatings, and interior deep steam restoration services."
        />
      </AnimatedContainer>

      {/* Services Grid */}
      <AnimatedContainer type="scale" delay={0.15} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <GlassCard
            key={service.id}
            glowColor={service.popular ? "purple" : "none"}
            interactive={true}
            className="flex flex-col justify-between min-h-[240px] border border-white/[0.04] bg-white/[0.01]"
          >
            {/* Header section with Icon & popular badge */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                  {getCategoryIcon(service.category)}
                </div>
                <div className="flex items-center gap-2">
                  {service.popular && (
                    <span className="text-[9px] uppercase tracking-widest text-neon-purple font-extrabold bg-neon-purple/10 border border-neon-purple/20 px-2.5 py-1 rounded-full shadow-glass-purple-glow">
                      Highly Popular
                    </span>
                  )}
                  {isAdmin && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleEditClick(service)}
                      className="p-2 rounded-lg bg-white/[0.05] border border-white/[0.1] text-gray-300 hover:text-white hover:bg-white/[0.1] transition-all flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Price</span>
                    </motion.button>
                  )}
                </div>
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white tracking-wide">
                  {service.name}
                </h3>
                <p className="text-sm text-gray-400 font-light leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>

            {/* Bottom Row: Pricing & Duration info */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/[0.04]">
              <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                <Clock className="w-4 h-4" />
                <span>Estimate: {service.duration}</span>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-xs text-gray-500 font-bold">From</span>
                <span className="text-2xl font-extrabold text-white font-mono leading-none">
                  {formatCurrency(service.price)}
                </span>
              </div>
            </div>

          </GlassCard>
        ))}
      </AnimatedContainer>

      {/* Glassmorphic Edit Price Dialog */}
      <AnimatePresence>
        {editingService && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop with motion */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingService(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Dialog Container */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="relative w-full max-w-md bg-white/[0.02] border border-white/10 backdrop-blur-2xl p-6 rounded-2xl shadow-2xl overflow-hidden z-10"
            >
              {/* Top ambient glow */}
              <div className="absolute -top-24 -left-24 w-48 h-48 bg-neon-purple/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setEditingService(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-lg font-bold text-white mb-2 pr-8">
                Edit Package Price
              </h3>
              <p className="text-xs text-gray-400 mb-6 font-light">
                Modify pricing details dynamically for the premium <strong className="text-sky-400">{editingService.name}</strong> package.
              </p>

              <form onSubmit={handleSave} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="price" className="text-xs text-gray-300 font-semibold tracking-wide">
                    New Price ($)
                  </label>
                  <input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-neon-purple/50 rounded-xl px-4 py-3 text-white font-mono placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-neon-purple/30 transition-all"
                    placeholder="Enter price amount"
                    autoFocus
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setEditingService(null)}
                    className="flex-1 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-gray-300 hover:text-white font-semibold py-2.5 rounded-xl text-sm transition-all"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-neon-purple to-sky-500 text-white font-bold py-2.5 rounded-xl text-sm shadow-glass-purple-glow hover:shadow-none hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Updating...</span>
                      </>
                    ) : (
                      "Save Price"
                    )}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
