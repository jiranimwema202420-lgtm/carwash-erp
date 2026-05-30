"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Trash2, 
  MessageSquare,
  HelpCircle,
  MapPin,
  Clock,
  BadgeAlert,
  Car
} from "lucide-react";
import { useAIChatbot } from "@/hooks/useAI";
import { cn } from "@/lib/utils";

export function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [unread, setUnread] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { messages, isLoading, sendMessage, clearChat } = useAIChatbot();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    
    const text = inputValue;
    setInputValue("");
    await sendMessage(text);
  };

  const handleQuickAction = async (text: string) => {
    if (isLoading) return;
    await sendMessage(text);
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (unread) setUnread(false);
  };

  const quickActions = [
    { text: "What services do you offer?", icon: Car },
    { text: "Where is AutoGlow located?", icon: MapPin },
    { text: "Reconciliation and M-Pesa status?", icon: BadgeAlert },
    { text: "What are your hours of operation?", icon: Clock }
  ];

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans">
      <AnimatePresence>
        {/* Floating Chat Panel */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={cn(
              "glass-panel w-[360px] md:w-[400px] h-[550px] flex flex-col overflow-hidden",
              "border border-white/10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
              "backdrop-blur-xl bg-black/40"
            )}
          >
            {/* Glassmorphic Header */}
            <div className="p-4 flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-cyan-500/10 via-transparent to-purple-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-glass-glow shadow-[0_0_15px_rgba(0,240,255,0.3)]">
                  <Bot className="w-5.5 h-5.5 text-black stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
                    AutoGlow Intelligence
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  </h3>
                  <span className="text-[10px] font-medium text-cyan-400/80 font-mono tracking-wider uppercase">Active Operator</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button 
                    onClick={clearChat}
                    title="Clear history"
                    className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button 
                  onClick={handleToggle}
                  className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-6">
                  <motion.div 
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="w-16 h-16 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-cyan-400"
                  >
                    <MessageSquare className="w-8 h-8 stroke-[1.5]" />
                  </motion.div>
                  
                  <div>
                    <h4 className="text-white text-sm font-bold tracking-wide">How can I assist your operations today?</h4>
                    <p className="text-xs text-gray-400 mt-1 max-w-[260px] mx-auto leading-relaxed">
                      Ask me about our service menu, parking space load factors, staff details, or Lipp M-Pesa integrations.
                    </p>
                  </div>

                  {/* Interactive Quick Actions */}
                  <div className="grid grid-cols-2 gap-2.5 w-full mt-2">
                    {quickActions.map((action, idx) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleQuickAction(action.text)}
                          className={cn(
                            "p-3 rounded-2xl text-left border border-white/[0.04]",
                            "bg-white/[0.01] hover:bg-white/[0.04] transition group relative",
                            "hover:border-cyan-400/30 flex flex-col justify-between h-[80px]"
                          )}
                        >
                          <Icon className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition" />
                          <span className="text-[10px] font-semibold text-gray-300 leading-tight block">{action.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={cn(
                        "flex items-start gap-2.5 max-w-[85%]",
                        msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                      )}
                    >
                      {msg.role !== "user" && (
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shrink-0">
                          <Bot className="w-4.5 h-4.5 text-black stroke-[2.5]" />
                        </div>
                      )}
                      <div className={cn(
                        "p-3.5 rounded-2xl text-xs leading-relaxed font-sans",
                        msg.role === "user" 
                          ? "bg-cyan-500/10 border border-cyan-500/20 text-white rounded-tr-none" 
                          : "bg-white/[0.03] border border-white/5 text-gray-200 rounded-tl-none prose prose-invert max-w-none"
                      )}>
                        {/* Render multi-line content safely */}
                        <div className="whitespace-pre-line prose-sm">{msg.content}</div>
                      </div>
                    </div>
                  ))}

                  {/* Typing Indicator */}
                  {isLoading && (
                    <div className="flex items-start gap-2.5 mr-auto max-w-[85%]">
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shrink-0">
                        <Bot className="w-4.5 h-4.5 text-black stroke-[2.5]" />
                      </div>
                      <div className="bg-white/[0.03] border border-white/5 p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Chat Input Footer */}
            <form onSubmit={handleSend} className="p-3 border-t border-white/10 flex items-center gap-2 bg-black/20">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask anything..."
                disabled={isLoading}
                className={cn(
                  "flex-1 bg-white/[0.03] border border-white/5 rounded-2xl px-4 py-3 text-xs text-white",
                  "placeholder-gray-500 focus:outline-none focus:border-cyan-400/50 transition font-sans"
                )}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className={cn(
                  "p-3 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 text-black font-bold shrink-0",
                  "shadow-glass-glow shadow-[0_0_10px_rgba(0,240,255,0.2)] hover:scale-105 active:scale-95 transition",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
              >
                <Send className="w-4 h-4 stroke-[2.5]" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger Circular Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleToggle}
        className={cn(
          "w-14 h-14 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-600 text-black",
          "flex items-center justify-center relative shadow-[0_8px_30px_rgba(0,240,255,0.3)]",
          "cursor-pointer group hover:shadow-[0_8px_30px_rgba(0,240,255,0.5)] border border-white/10 transition duration-300"
        )}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 45, opacity: 0 }}
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </motion.div>
          ) : (
            <motion.div
              key="bot"
              initial={{ rotate: 45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -45, opacity: 0 }}
              className="relative"
            >
              <Bot className="w-6 h-6 stroke-[2.5] group-hover:animate-wiggle" />
              {unread && (
                <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-black animate-pulse" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
