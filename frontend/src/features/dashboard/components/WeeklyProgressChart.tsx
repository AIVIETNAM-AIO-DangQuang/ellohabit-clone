"use client";

import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WeeklyProgressDay } from "../types";

const WEEKDAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

interface WeeklyProgressChartProps {
  days: WeeklyProgressDay[];
  onSelectDate: (isoDate: string) => void;
}

export function WeeklyProgressChart({ days, onSelectDate }: WeeklyProgressChartProps) {
  const avgRate =
    days.length > 0
      ? Math.round(days.reduce((sum, d) => sum + d.completion_rate, 0) / days.length)
      : 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Biểu đồ tiến độ hàng tuần</span>
        </CardTitle>
        <span className="text-xs font-medium tabular-nums text-[var(--text-secondary)]">
          TB tuần: <strong className="text-[var(--text-primary)]">{avgRate}%</strong>
        </span>
      </CardHeader>
      <CardContent className="pt-2">
        <div
          className="grid h-36 grid-cols-7 items-end gap-2"
          role="group"
          aria-label="Biểu đồ tiến độ 7 ngày trong tuần"
        >
          {days.map((day) => {
            const pct = Math.max(0, Math.min(100, Math.round(day.completion_rate)));
            const label = WEEKDAY_LABELS[day.weekday_index] ?? "T2";
            const dayNumber = day.date.slice(8, 10);

            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onSelectDate(day.date)}
                aria-label={`Ngày ${day.date}: hoàn thành ${day.completed_count}/${day.total_count} (${day.completion_rate}%)`}
                aria-pressed={day.is_selected}
                className={cn(
                  "group flex h-full flex-col items-center justify-end gap-1.5 rounded-[var(--radius-sm)] p-1 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
                  day.is_selected
                    ? "bg-[var(--surface-subtle)]"
                    : "hover:bg-[var(--surface-subtle)]/60",
                )}
              >
                <span className="text-[10px] font-medium tabular-nums text-[var(--text-secondary)]">
                  {pct}%
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={cn(
                      "w-full max-w-[30px] rounded-t-[var(--radius-xs)] transition-all duration-300",
                      day.is_selected
                        ? "bg-[var(--brand-primary)]"
                        : pct >= 100
                          ? "bg-[var(--accent-emerald)]"
                          : pct > 0
                            ? "bg-[var(--brand-primary)]/60"
                            : "bg-[var(--border-subtle)]",
                    )}
                    style={{ height: pct > 0 ? `${Math.max(12, pct)}%` : "6px" }}
                  />
                </div>
                <div className="text-center leading-tight">
                  <span
                    className={cn(
                      "block text-[11px] font-semibold",
                      day.is_today
                        ? "text-[var(--brand-primary)]"
                        : "text-[var(--text-secondary)]",
                    )}
                  >
                    {label}
                  </span>
                  <span className="block text-[10px] tabular-nums text-[var(--text-tertiary)]">
                    {dayNumber}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
