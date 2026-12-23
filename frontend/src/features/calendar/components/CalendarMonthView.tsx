"use client";

import { Check, Repeat } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import type { CalendarDaySummary, CalendarEvent } from "../types";

interface CalendarMonthViewProps {
  days: CalendarDaySummary[];
  allDayItems: CalendarEvent[];
  timedBlocks: CalendarEvent[];
  weekStartsOn: "monday" | "sunday";
  onSelectEvent: (event: CalendarEvent) => void;
  onJumpToDay: (date: string) => void;
}

const HEADERS_MON = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;
const HEADERS_SUN = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

export function CalendarMonthView({
  days,
  allDayItems,
  timedBlocks,
  weekStartsOn,
  onSelectEvent,
  onJumpToDay,
}: CalendarMonthViewProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const headers = weekStartsOn === "sunday" ? HEADERS_SUN : HEADERS_MON;

  const eventsByDate = new Map<string, CalendarEvent[]>();
  for (const evt of [...allDayItems, ...timedBlocks]) {
    const arr = eventsByDate.get(evt.date) ?? [];
    arr.push(evt);
    eventsByDate.set(evt.date, arr);
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      {/* Weekday Header Row */}
      <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50">
        {headers.map((lbl) => (
          <div
            key={lbl}
            className="border-r border-[var(--border-subtle)] py-2 text-center text-xs font-semibold text-[var(--text-secondary)] last:border-r-0"
          >
            {lbl}
          </div>
        ))}
      </div>

      {/* Month Day Cells */}
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const dayEvents = eventsByDate.get(day.date) ?? [];
          const visible = dayEvents.slice(0, 3);
          const overflow = Math.max(0, dayEvents.length - visible.length);

          return (
            <div
              key={day.date}
              className={cn(
                "min-h-[108px] border-r border-b border-[var(--border-subtle)] p-1.5 transition-colors last:border-r-0",
                !day.is_in_current_month && "bg-[var(--surface-subtle)]/35 opacity-60",
                day.is_today && "bg-[var(--brand-primary)]/5",
              )}
            >
              <div className="mb-1 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => onJumpToDay(day.date)}
                  aria-label={`Xem chi tiết ngày ${day.date}`}
                  className={cn(
                    "inline-flex h-6 min-w-[24px] items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums transition-colors hover:bg-[var(--surface-subtle)]",
                    day.is_today
                      ? "bg-[var(--brand-primary)] text-white hover:opacity-90"
                      : "text-[var(--text-primary)]",
                  )}
                >
                  {Number(day.date.slice(8, 10))}
                </button>

                {day.total_count > 0 && (
                  <span className="text-[10px] font-medium tabular-nums text-[var(--text-secondary)]">
                    {day.completed_count}/{day.total_count}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                {visible.map((evt) => {
                  const colors = resolveHabitColors(evt.color, isDark);
                  return (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onSelectEvent(evt)}
                      style={{ backgroundColor: colors.bg, color: colors.fg }}
                      className={cn(
                        "flex w-full items-center gap-1 rounded-[var(--radius-xs)] px-1.5 py-0.5 text-left text-[11px] font-medium transition-opacity hover:opacity-85",
                        evt.is_virtual && "border border-dashed border-current opacity-80",
                        evt.is_completed && "line-through opacity-70",
                      )}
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

                {overflow > 0 && (
                  <button
                    type="button"
                    onClick={() => onJumpToDay(day.date)}
                    className="w-full rounded px-1 py-0.5 text-left text-[10px] font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    +{overflow} mục khác
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
