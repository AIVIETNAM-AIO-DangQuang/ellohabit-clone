"use client";

import { Check, Plus, Repeat } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import type { CalendarDaySummary, CalendarEvent } from "../types";
import { layoutTimedEvents, splitOvernightEvents } from "../utils/calendar-layout";

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT_PX = 52;
const DEFAULT_SCROLL_HOUR = 7; // Auto-scroll to 07:00 working hours instead of 00:00 midnight
const WEEKDAY_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

interface CalendarTimeGridProps {
  days: CalendarDaySummary[];
  allDayItems: CalendarEvent[];
  timedBlocks: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
  onCreateAtSlot: (date: string, hhmm: string) => void;
  onJumpToDay?: (date: string) => void;
}

function getWeekdayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dow = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).getUTCDay();
  return WEEKDAY_VI[dow] ?? "T2";
}

export function CalendarTimeGrid({
  days,
  allDayItems,
  timedBlocks,
  onSelectEvent,
  onCreateAtSlot,
  onJumpToDay,
}: CalendarTimeGridProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const splitTimed = splitOvernightEvents(timedBlocks);
  const isWeek = days.length > 1;
  const maxCols = isWeek ? 2 : 3;

  // Current time indicator vertical position in pixels
  const nowTopPx = useMemo(() => {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    return (mins / 60) * HOUR_HEIGHT_PX;
  }, []);

  // Auto-scroll to 07:00 (working morning) on initial mount
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = DEFAULT_SCROLL_HOUR * HOUR_HEIGHT_PX;
  }, []);

  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className={cn(isWeek ? "min-w-[680px]" : "w-full")}>
        {/* Day Column Headers */}
        <div
          className="grid border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/40"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <div className="border-r border-[var(--border-subtle)] p-2 text-center text-[11px] font-medium text-[var(--text-tertiary)]">
            Giờ
          </div>
          {days.map((day) => (
            <button
              key={day.date}
              type="button"
              onClick={() => onJumpToDay?.(day.date)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center border-r border-[var(--border-subtle)] px-2 py-2 text-center transition-colors last:border-r-0 hover:bg-[var(--surface-subtle)]/60",
                day.is_today && "bg-[var(--brand-primary)]/10",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-semibold uppercase",
                  day.is_today ? "text-[var(--brand-primary)]" : "text-[var(--text-secondary)]",
                )}
              >
                {getWeekdayLabel(day.date)}
              </span>
              <span
                className={cn(
                  "mt-0.5 text-base font-bold tabular-nums",
                  day.is_today ? "text-[var(--brand-primary)]" : "text-[var(--text-primary)]",
                )}
              >
                {day.date.slice(8, 10)}
              </span>
              {day.total_count > 0 && (
                <span className="mt-0.5 text-[10px] tabular-nums text-[var(--text-secondary)]">
                  {day.completed_count}/{day.total_count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* All-Day Strip (Multi-Day Tasks + All-Day Habits) */}
        <div
          className="grid border-b border-[var(--border-subtle)] bg-[var(--surface-card)]"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <div className="flex items-center justify-center border-r border-[var(--border-subtle)] p-1.5 text-[10px] font-medium text-[var(--text-tertiary)]">
            Cả ngày
          </div>
          {days.map((day) => {
            const items = allDayItems.filter((e) => e.date === day.date);
            return (
              <div
                key={`allday-${day.date}`}
                className="min-h-[42px] space-y-1 border-r border-[var(--border-subtle)] p-1.5 last:border-r-0"
              >
                {items.map((evt) => {
                  const colors = resolveHabitColors(evt.color, isDark);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onSelectEvent(evt)}
                      className={cn(
                        "flex w-full cursor-pointer items-center gap-1 rounded-[var(--radius-xs)] px-1.5 py-1 text-left text-[11px] font-semibold transition-opacity hover:opacity-85",
                        evt.is_virtual && "border border-dashed border-current opacity-80",
                        evt.is_completed && "line-through opacity-70",
                      )}
                      style={{ backgroundColor: colors.bg, color: colors.fg }}
                    >
                      {evt.is_completed ? (
                        <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : evt.is_virtual ? (
                        <Repeat className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : null}
                      <span className="truncate">{evt.title}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* 24-Hour Timeline Grid (auto-scrolled to 07:00) */}
        <div
          ref={scrollRef}
          className="relative grid max-h-[540px] overflow-y-auto"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          {/* Hour labels column */}
          <div className="border-r border-[var(--border-subtle)] bg-[var(--surface-subtle)]/20">
            {HOURS.map((hour) => (
              <div
                key={`lbl-${hour}`}
                style={{ height: `${HOUR_HEIGHT_PX}px` }}
                className="border-b border-[var(--border-subtle)]/60 pr-2 pt-1 text-right text-[10px] font-medium tabular-nums text-[var(--text-tertiary)]"
              >
                {String(hour).padStart(2, "0")}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dayTimed = splitTimed.filter((e) => e.date === day.date);
            const positioned = layoutTimedEvents(dayTimed, maxCols);

            return (
              <div
                key={`col-${day.date}`}
                className="relative border-r border-[var(--border-subtle)] last:border-r-0"
                style={{ height: `${HOURS.length * HOUR_HEIGHT_PX}px` }}
              >
                {/* Live Current-Time Horizontal Indicator on Today */}
                {day.is_today && (
                  <div
                    aria-hidden="true"
                    style={{ top: `${nowTopPx}px` }}
                    className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
                  >
                    <span className="-ml-1 h-2 w-2 rounded-full bg-[var(--text-primary)]" />
                    <span className="h-[1.5px] flex-1 bg-[var(--text-primary)]" />
                  </div>
                )}

                {/* Clickable hour slots */}
                {HOURS.map((hour) => {
                  const hhmm = `${String(hour).padStart(2, "0")}:00`;
                  return (
                    <button
                      key={`slot-${day.date}-${hour}`}
                      type="button"
                      aria-label={`Tạo công việc ngày ${day.date} lúc ${hhmm}`}
                      onClick={() => onCreateAtSlot(day.date, hhmm)}
                      style={{ height: `${HOUR_HEIGHT_PX}px` }}
                      className="group flex w-full cursor-pointer items-start justify-end border-b border-[var(--border-subtle)]/60 p-1 transition-colors hover:bg-[var(--brand-primary)]/5"
                    >
                      <Plus
                        className="h-3 w-3 text-[var(--text-tertiary)] opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}

                {/* Positioned Timed Event Blocks (compact single-line when < 36px so time never clips) */}
                {positioned.map((pos) => {
                  const topPx = (pos.startMinutes / 60) * HOUR_HEIGHT_PX;
                  const heightPx = Math.max(
                    26,
                    ((pos.endMinutes - pos.startMinutes) / 60) * HOUR_HEIGHT_PX - 2,
                  );
                  const isCompactBlock = heightPx < 36;
                  const widthPct = 100 / pos.totalColumns;
                  const leftPct = pos.column * widthPct;
                  const colors = resolveHabitColors(pos.event.color, isDark);

                  return (
                    <button
                      key={pos.event.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectEvent(pos.event);
                      }}
                      style={{
                        top: `${topPx}px`,
                        height: `${heightPx}px`,
                        left: `calc(${leftPct}% + 2px)`,
                        width: `calc(${widthPct}% - 4px)`,
                        backgroundColor: colors.bg,
                        color: colors.fg,
                      }}
                      className={cn(
                        "absolute z-10 flex cursor-pointer overflow-hidden rounded-[var(--radius-xs)] px-1.5 text-left text-[11px] leading-tight transition-opacity hover:opacity-90",
                        isCompactBlock ? "items-center gap-1 py-0" : "flex-col justify-start py-1",
                        pos.event.is_virtual && "border border-dashed border-current opacity-85",
                        pos.event.is_completed && "line-through opacity-75",
                      )}
                    >
                      {isCompactBlock ? (
                        <>
                          {pos.event.start_time && (
                            <span className="shrink-0 text-[10px] font-medium tabular-nums opacity-85">
                              {pos.event.start_time.slice(0, 5)}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 truncate font-semibold">
                            {pos.event.title}
                          </span>
                          {pos.hiddenOverflowCount > 0 && (
                            <span className="shrink-0 rounded bg-black/20 px-1 text-[9px] font-bold">
                              +{pos.hiddenOverflowCount}
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex w-full items-center justify-between gap-1">
                            <span className="truncate font-semibold">{pos.event.title}</span>
                            {pos.hiddenOverflowCount > 0 && (
                              <span className="shrink-0 rounded bg-black/20 px-1 text-[10px] font-bold">
                                +{pos.hiddenOverflowCount}
                              </span>
                            )}
                          </div>
                          {pos.event.start_time && (
                            <span className="mt-0.5 block truncate text-[10px] tabular-nums opacity-85">
                              {pos.event.start_time.slice(0, 5)}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
