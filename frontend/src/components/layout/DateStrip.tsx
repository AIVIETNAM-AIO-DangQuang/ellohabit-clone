"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

export type WeekStartDay = "monday" | "sunday";

interface DateStripProps {
  selectedDate: string; // YYYY-MM-DD
  todayDate: string; // YYYY-MM-DD
  onSelectDate: (isoDate: string) => void;
  weekStartsOn?: WeekStartDay;
  daysToShow?: number;
  className?: string;
}

const WEEKDAY_LABELS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
}

function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shiftIsoDays(iso: string, delta: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return toIsoDate(dt);
}

export function buildDateStripDays(
  anchorIso: string,
  daysToShow: number,
  weekStartsOn: WeekStartDay,
): Date[] {
  const anchor = parseIsoDate(anchorIso);
  if (daysToShow === 7) {
    const dow = anchor.getUTCDay(); // 0=Sun..6=Sat
    const offsetToStart = weekStartsOn === "monday" ? (dow === 0 ? -6 : 1 - dow) : -dow;
    const start = new Date(anchor);
    start.setUTCDate(anchor.getUTCDate() + offsetToStart);
    return Array.from({ length: 7 }, (_, i) => {
      const next = new Date(start);
      next.setUTCDate(start.getUTCDate() + i);
      return next;
    });
  }

  const half = Math.floor(daysToShow / 2);
  return Array.from({ length: daysToShow }, (_, i) => {
    const next = new Date(anchor);
    next.setUTCDate(anchor.getUTCDate() - half + i);
    return next;
  });
}

/**
 * HelloHabit-inspired continuous DateStrip:
 * - Mobile (< 768px): Exact 7-day Mon–Sun week grid fitting 390px with zero horizontal scrollbar + week chevrons.
 * - Tablet/Desktop (>= 768px): Smooth centered continuous strip with hidden scrollbar and auto-scroll to selected date.
 */
export function DateStrip({
  selectedDate,
  todayDate,
  onSelectDate,
  weekStartsOn = "monday",
  daysToShow = 19,
  className,
}: DateStripProps) {
  const todayYear = parseIsoDate(todayDate).getUTCFullYear();
  const selectedBtnRef = useRef<HTMLButtonElement | null>(null);

  const mobileWeekDays = useMemo(
    () => buildDateStripDays(selectedDate, 7, weekStartsOn),
    [selectedDate, weekStartsOn],
  );
  const desktopDays = useMemo(
    () => buildDateStripDays(selectedDate, daysToShow, weekStartsOn),
    [selectedDate, daysToShow, weekStartsOn],
  );

  // Auto-center selected tile on desktop/tablet strip
  useEffect(() => {
    const el = selectedBtnRef.current;
    if (!el || typeof el.scrollIntoView !== "function") return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [selectedDate]);

  const renderTile = (dateObj: Date, isDesktop = false) => {
    const iso = toIsoDate(dateObj);
    const isSelected = iso === selectedDate;
    const isToday = iso === todayDate;
    const dow = WEEKDAY_LABELS_VI[dateObj.getUTCDay()] ?? "T2";
    const isOtherYear = dateObj.getUTCFullYear() !== todayYear;
    const dayLabel = isOtherYear
      ? `${dateObj.getUTCDate()}/${dateObj.getUTCMonth() + 1}`
      : String(dateObj.getUTCDate());

    return (
      <button
        key={`${isDesktop ? "d" : "m"}-${iso}`}
        ref={isDesktop && isSelected ? selectedBtnRef : undefined}
        type="button"
        role="option"
        aria-selected={isSelected}
        aria-label={`Ngày ${iso}${isToday ? " (Hôm nay)" : ""}`}
        onClick={() => onSelectDate(iso)}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-sm)] border transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
          isDesktop ? "h-[52px] min-w-[46px] flex-1 px-1.5" : "h-[50px] w-full px-0.5",
          isSelected
            ? "border-[1.5px] border-[var(--border-strong)] bg-[var(--surface-elevated)] font-bold text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
            : "border-transparent bg-[var(--surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
        )}
      >
        <span
          className={cn(
            "text-[10px] font-semibold uppercase tracking-wide leading-none",
            isToday
              ? "text-[var(--brand-primary)]"
              : isOtherYear
                ? "text-[var(--brand-primary)]/80"
                : undefined,
          )}
        >
          {isOtherYear ? `'${String(dateObj.getUTCFullYear()).slice(-2)}` : dow}
        </span>
        <span className="tabular-nums mt-1 text-[15px] leading-none">{dayLabel}</span>
      </button>
    );
  };

  // When explicit daysToShow === 7 is requested (e.g. unit test or compact widget), render single 7-col grid
  if (daysToShow === 7) {
    return (
      <div
        role="listbox"
        aria-label="Chọn ngày theo dõi"
        className={cn(
          "grid w-full grid-cols-7 gap-1.5 border-b border-[var(--border-divider)] bg-[var(--surface-header)] px-2.5 py-2",
          className,
        )}
      >
        {mobileWeekDays.map((d) => renderTile(d, false))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full border-b border-[var(--border-divider)] bg-[var(--surface-header)]",
        className,
      )}
    >
      {/* Mobile (< 768px): Exact 7-day Mon–Sun week fitting 390px cleanly with week navigation */}
      <div className="flex items-center gap-1 px-2 py-2 md:hidden">
        <button
          type="button"
          aria-label="Tuần trước"
          onClick={() => onSelectDate(shiftIsoDays(selectedDate, -7))}
          className="flex h-9 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          role="listbox"
          aria-label="Chọn ngày trong tuần"
          className="grid flex-1 grid-cols-7 gap-1"
        >
          {mobileWeekDays.map((d) => renderTile(d, false))}
        </div>

        <button
          type="button"
          aria-label="Tuần tiếp theo"
          onClick={() => onSelectDate(shiftIsoDays(selectedDate, 7))}
          className="flex h-9 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Tablet / Desktop (>= 768px): Continuous scrollable strip with hidden scrollbar */}
      <div
        role="listbox"
        aria-label="Chọn ngày theo dõi"
        className="no-scrollbar hidden w-full items-center gap-1.5 overflow-x-auto px-3 py-2 md:flex"
      >
        {desktopDays.map((d) => renderTile(d, true))}
      </div>
    </div>
  );
}
