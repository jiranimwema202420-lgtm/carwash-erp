"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "deep-space";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read from local storage
    const savedTheme = localStorage.getItem("autoglow-theme") as Theme;
    if (savedTheme === "dark" || savedTheme === "deep-space") {
      setThemeState(savedTheme);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const root = window.document.documentElement;
    root.classList.remove("dark", "deep-space");
    
    if (theme === "deep-space") {
      root.classList.add("deep-space");
    } else {
      root.classList.add("dark");
    }

    localStorage.setItem("autoglow-theme", theme);
  }, [theme, mounted]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "dark" ? "deep-space" : "dark"));
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  // Prevent flash by rendering children only after mounting
  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      <div className="min-h-screen text-gray-100 antialiased selection:bg-neon-cyan/30 selection:text-white">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
