"use client";

import { Bell, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HabitIcon } from "@/features/habits/components/HabitIcon";
import { resolveHabitColors } from "@/lib/habit-colors";
import type { UpcomingReminder } from "../types";

interface UpcomingRemindersPanelProps {
  reminders: UpcomingReminder[];
}

export function UpcomingRemindersPanel({ reminders }: UpcomingRemindersPanelProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Bell className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Lời nhắc sắp tới</span>
        </CardTitle>
        <Badge variant="neutral">{reminders.length}</Badge>
      </CardHeader>
      <CardContent className="pt-2">
        {reminders.length === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
            Không có lời nhắc nào cho ngày này. Bạn có thể thêm lời nhắc trong phần chỉnh sửa thói
            quen.
          </p>
        ) : (
          <ul className="space-y-2">
            {reminders.map((rem) => {
              const colors = resolveHabitColors(rem.habit_color, isDark);
              return (
                <li key={rem.id}>
                  <Link
                    href={`/habits/${rem.habit_id}`}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm transition-colors hover:bg-[var(--surface-subtle)]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)]"
                        style={{ backgroundColor: colors.bg, color: colors.fg }}
                      >
                        <HabitIcon name={rem.habit_icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {rem.habit_name}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {rem.reminder_time.slice(0, 5)}
                      </span>
                      {rem.is_habit_completed ? (
                        <CheckCircle2
                          className="h-4 w-4 text-[var(--accent-emerald)]"
                          aria-label="Đã hoàn thành"
                        />
                      ) : rem.is_past ? (
                        <Badge variant="warning">Đã qua</Badge>
                      ) : (
                        <Badge variant="outline">Sắp tới</Badge>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
