"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import Calendar from "@/components/Calendar";
import TaskPanel from "@/components/TaskPanel";

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-8 h-8" />;

  const isDark = resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="p-2 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
      aria-label="테마 전환"
    >
      {isDark ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
    </button>
  );
}

export default function Home() {
  const today = getTodayStr();
  const [selectedDate, setSelectedDate] = useState(today);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [activeDates, setActiveDates] = useState<string[]>([]);

  const fetchActiveDates = useCallback(async () => {
    const month = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}`;
    const res = await fetch(`/api/tasks?month=${month}`);
    const data = await res.json();
    setActiveDates(data);
  }, [currentMonth]);

  useEffect(() => {
    fetchActiveDates();
  }, [fetchActiveDates]);

  const handleMonthChange = (delta: number) => {
    setCurrentMonth((prev) => {
      const d = new Date(prev.getFullYear(), prev.getMonth() + delta, 1);
      return d;
    });
  };

  const handleTodayClick = () => {
    const d = new Date();
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDate(today);
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <span className="text-sm font-semibold tracking-widest uppercase text-neutral-400 dark:text-neutral-500">
          TIW
        </span>
        <ThemeToggle />
      </header>

      {/* Main layout */}
      <main className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Calendar panel */}
        <section className="
          md:w-[420px] md:flex-shrink-0
          p-6
          border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800
          overflow-hidden
        ">
          <Calendar
            currentMonth={currentMonth}
            selectedDate={selectedDate}
            activeDates={activeDates}
            onDateSelect={setSelectedDate}
            onMonthChange={handleMonthChange}
            onTodayClick={handleTodayClick}
          />
        </section>

        {/* Task panel */}
        <section className="flex-1 p-6 overflow-hidden flex flex-col">
          <TaskPanel
            selectedDate={selectedDate}
            onTasksChange={fetchActiveDates}
          />
        </section>
      </main>
    </div>
  );
}
