"use client";

import { useState, useCallback, useEffect } from "react";
import { ChatMessage, RevenueForecast, DemandForecast, StaffOptimization } from "@/types/ai";

/**
 * Reusable React hook managing chat assistant histories, states, and requests.
 */
export function useAIChatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (text: string, context?: Record<string, unknown>) => {
    if (!text.trim()) return;

    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      role: "user",
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: text, context })
      });

      if (!response.ok) {
        throw new Error(`Chat request failed with status: ${response.status}`);
      }

      const data = await response.json();
      
      const modelMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "model",
        content: data.response,
        timestamp: data.timestamp || new Date().toISOString()
      };

      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error("[useAIChatbot Error]:", error);
      
      const errorMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 9),
        role: "model",
        content: "Oops! I encountered a network glitch while processing that. Please check your connection or try again shortly.",
        timestamp: new Date().toISOString()
      };
      
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearChat = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    isLoading,
    sendMessage,
    clearChat
  };
}

/**
 * Reusable React hook driving predictions, forecasting matrices, and allocations.
 */
export function useAIInsights(tenantId?: string) {
  const [revenue, setRevenue] = useState<RevenueForecast[]>([]);
  const [demand, setDemand] = useState<DemandForecast[]>([]);
  const [staff, setStaff] = useState<StaffOptimization[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = tenantId ? `/api/ai/insights?tenantId=${tenantId}` : "/api/ai/insights";
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Insights retrieval failed: ${response.statusText}`);
      }
      const data = await response.json();
      
      setRevenue(data.revenue || []);
      setDemand(data.demand || []);
      setStaff(data.staff || []);
    } catch (err) {
      console.error("[useAIInsights Hook Error]:", err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [tenantId]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  return {
    revenue,
    demand,
    staff,
    loading,
    error,
    refreshInsights: fetchInsights
  };
}
