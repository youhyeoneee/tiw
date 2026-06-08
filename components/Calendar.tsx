"use client";

import { useMemo } from "react";

interface CalendarProps {
  currentMonth: Date;
  selectedDate: string;
  activeDates: string[];
  onDateSelect: (date: string) => void;
  onMonthChange: (delta: number) => void;
  onTodayClick: () => void;
}

function toDateString(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function Calendar({
  currentMonth,
  selectedDate,
  activeDates,
  onDateSelect,
  onMonthChange,
  onTodayClick,
}: CalendarProps) {
  const today = useMemo(() => {
    const d = new Date();
    return toDateString(d.getFullYear(), d.getMonth(), d.getDate());
  }, []);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthLabel = currentMonth.toLocaleString("ko-KR", {
    month: "long",
    year: "numeric",
  });

  const days = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells: { date: string; current: boolean }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      cells.push({ date: toDateString(year, month - 1, d), current: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: toDateString(year, month, d), current: true });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
      cells.push({ date: toDateString(year, month + 1, d), current: false });
    }

    return cells;
  }, [year, month]);

  const activeSet = useMemo(() => new Set(activeDates), [activeDates]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-1">
        <h2 className="text-2xl font-semibold tracking-tight">{monthLabel}</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onMonthChange(-1)}
            className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
            aria-label="이전 달"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={onTodayClick}
            className="px-3 py-1 text-sm rounded-full border border-neutral-300 dark:border-neutral-600 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors font-medium"
          >
            Today
          </button>
          <button
            onClick={() => onMonthChange(1)}
            className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
            aria-label="다음 달"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-neutral-400 dark:text-neutral-500 pb-2"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 flex-1">
        {days.map(({ date, current }) => {
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const hasTask = activeSet.has(date);
          const dayNum = parseInt(date.split("-")[2], 10);

          return (
            <div
              key={date}
              onClick={() => onDateSelect(date)}
              className={`
                flex flex-col items-center justify-start pt-2 pb-1 cursor-pointer
                transition-colors rounded-lg
                ${!current ? "opacity-30" : ""}
                ${isSelected && !isToday ? "bg-neutral-100 dark:bg-neutral-800" : ""}
                hover:bg-neutral-100 dark:hover:bg-neutral-800
              `}
            >
              <span
                className={`
                  w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium
                  ${isToday
                    ? "bg-foreground text-background"
                    : ""}
                `}
              >
                {dayNum}
              </span>
              {hasTask && (
                <span
                  className={`
                    w-1 h-1 rounded-full mt-1
                    ${isToday ? "bg-background" : "bg-foreground opacity-40"}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
