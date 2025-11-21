"use client";
import React, { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // On mount, get theme from localStorage or default to dark
    const saved = localStorage.getItem("theme");
    const isDark = saved === "light" ? false : true;
    setDark(isDark);
    
    // Apply theme immediately
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    // Update theme when dark state changes
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark, mounted]);

  const toggleTheme = () => {
    console.log("Theme toggle clicked, current:", dark ? "dark" : "light");
    setDark((d) => !d);
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <button
        className="transition px-3 py-2 rounded-full shadow-lg border-2 border-indigo-200 bg-white/80 text-indigo-700 font-bold text-lg focus:outline-none"
        style={{ minWidth: 44 }}
        aria-label="Toggle light/dark mode"
      >
        🌙
      </button>
    );
  }

  return (
    <button
      className={`transition px-3 py-2 rounded-full shadow-lg border-2 border-indigo-200 bg-white/80 dark:bg-gray-900 dark:border-gray-700 text-indigo-700 dark:text-yellow-300 font-bold text-lg focus:outline-none hover:scale-110 hover:shadow-xl`}
      onClick={toggleTheme}
      aria-label="Toggle light/dark mode"
      style={{ minWidth: 44 }}
    >
      {dark ? "🌙" : "☀️"}
    </button>
  );
}
