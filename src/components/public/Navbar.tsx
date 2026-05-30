"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

export function PublicNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Book Now", href: "/bookings" },
    { name: "Services", href: "/services" },
    { name: "Pricing", href: "/pricing" },
    { name: "About Us", href: "/about" },
    { name: "FAQs", href: "/faq" },
    { name: "Contact", href: "/contact" }
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "fixed top-0 left-0 right-0 z-40 transition-all duration-300 w-full select-none",
          scrolled
            ? "glass-panel h-16 border-b border-white/5 bg-black/50 shadow-glass"
            : "bg-transparent h-20"
        )}
      >
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          {/* Logo brand */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-glass-glow shadow-[0_0_12px_rgba(0,240,255,0.2)] shrink-0">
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

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-white/[0.01] border border-white/[0.03]">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 text-xs font-bold transition-all duration-300 rounded-full",
                    isActive 
                      ? "text-white" 
                      : "text-gray-400 hover:text-white"
                  )}
                >
                  <span className="relative z-10">{link.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-public-nav"
                      className="absolute inset-0 bg-white/[0.03] border border-white/[0.06] rounded-full -z-10 shadow-inner"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 cursor-pointer shadow-lg shadow-cyan-500/10 focus:outline-none"
                  >
                    <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                    Go to Dashboard
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={logout}
                  className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] cursor-pointer"
                >
                  Sign Out
                </motion.button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-300 bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 stroke-[2.5]" />
                    Sign In
                  </motion.button>
                </Link>
                <Link href="/register">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 cursor-pointer shadow-lg shadow-cyan-500/10 focus:outline-none"
                  >
                    Register
                  </motion.button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </motion.nav>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-x-0 top-20 z-30 md:hidden p-6 mx-4 rounded-3xl glass-panel bg-black/95 border border-white/5 flex flex-col gap-4 shadow-glass max-h-[70vh] overflow-y-auto"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "px-4 py-3 rounded-xl text-sm font-bold transition-all",
                      isActive
                        ? "bg-white/[0.03] text-neon-cyan border border-white/[0.05]"
                        : "text-gray-400 hover:text-white"
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>
            
            <div className="h-px bg-white/5" />

            {isAuthenticated ? (
              <div className="flex flex-col gap-2 w-full">
                <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-cyan-400 to-blue-500 cursor-pointer shadow-lg shadow-cyan-500/10">
                    <Sparkles className="w-4 h-4 stroke-[2.5]" />
                    Go to Dashboard
                  </button>
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full py-3.5 rounded-xl text-sm font-bold text-gray-400 bg-white/[0.02] border border-white/[0.05] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 w-full">
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-gray-300 bg-white/[0.02] border border-white/[0.05] cursor-pointer">
                    <LogIn className="w-4 h-4 stroke-[2.5]" />
                    Sign In
                  </button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-cyan-400 to-blue-500 cursor-pointer shadow-lg shadow-cyan-500/10">
                    Register Account
                  </button>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default PublicNavbar;
