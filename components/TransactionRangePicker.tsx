"use client";

import { cn } from "@/lib/cn";
import {
  addCalendarMonths,
  formatDateInputValue,
  formatDisplayDate,
  parseDateOnly,
  startOfToday,
} from "@/lib/dates";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function monthLabel(month: Date) {
  return month.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function TransactionRangePicker({
  from,
  to,
  onChange,
}: {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}) {
  const today = startOfToday();
  const initial = parseDateOnly(from) ?? parseDateOnly(to) ?? today;
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(initial.getFullYear(), initial.getMonth(), 1),
  );
  const [anchor, setAnchor] = useState(from && !to ? from : "");

  const firstOfMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();
  const cells = [
    ...Array.from({ length: firstOfMonth.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const atCurrentMonth =
    firstOfMonth.getFullYear() === currentMonth.getFullYear() &&
    firstOfMonth.getMonth() === currentMonth.getMonth();
  const start = anchor || from;
  const end = anchor ? "" : to;

  function pick(date: Date) {
    if (date > today) {
      return;
    }
    const iso = formatDateInputValue(date);
    if (!start || end) {
      setAnchor(iso);
      return;
    }
    const nextFrom = iso < start ? iso : start;
    const nextTo = iso < start ? start : iso;
    setAnchor("");
    onChange(nextFrom, nextTo);
  }

  return (
    <div className="rounded-2xl border border-line bg-cream p-3 sm:p-4">
      <p className="text-sm text-muted">
        {start && !end
          ? `Start ${formatDisplayDate(start)}. Choose the last day.`
          : from && to
            ? `${formatDisplayDate(from)} to ${formatDisplayDate(to)}`
            : "Choose the first day, then the last day."}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-card"
          aria-label="Previous month"
          onClick={() => setVisibleMonth(addCalendarMonths(firstOfMonth, -1))}
        >
          <ChevronLeft size={18} />
        </button>
        <p className="font-medium text-ink" aria-live="polite">
          {monthLabel(firstOfMonth)}
        </p>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-card disabled:cursor-not-allowed disabled:text-muted/40"
          aria-label="Next month"
          disabled={atCurrentMonth}
          onClick={() => setVisibleMonth(addCalendarMonths(firstOfMonth, 1))}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <div role="grid" aria-label="Choose transaction dates" className="mt-3 grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="pb-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted"
          >
            {day}
          </div>
        ))}
        {cells.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} />;
          }
          const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
          const iso = formatDateInputValue(date);
          const disabled = date > today;
          const selected = iso === start || iso === end || (from && to && iso === from) || (from && to && iso === to);
          const inside = Boolean(from && to && iso >= from && iso <= to);
          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-selected={selected || inside}
              aria-current={iso === formatDateInputValue(today) ? "date" : undefined}
              className={cn(
                "grid h-9 place-items-center rounded-full text-sm transition-colors",
                disabled && "cursor-not-allowed text-muted/40",
                !disabled && !selected && !inside && "text-ink hover:bg-card",
                inside && !selected && "bg-teal/10 text-ink",
                selected && "bg-teal font-semibold text-white",
              )}
              onClick={() => pick(date)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
