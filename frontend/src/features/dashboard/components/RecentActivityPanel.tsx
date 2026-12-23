"use client";

import { Activity, CheckSquare, Flame } from "lucide-react";
import Link from "next/link";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { resolveHabitColors } from "@/lib/habit-colors";
import type { RecentActivityItem } from "../types";

interface RecentActivityPanelProps {
  items: RecentActivityItem[];
}

export function RecentActivityPanel({ items }: RecentActivityPanelProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Activity className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>Hoạt động gần đây</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        {items.length === 0 ? (
          <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
            Chưa có hoạt động nào được ghi nhận. Hoàn thành thói quen hoặc nhiệm vụ để xem dòng
            thời gian tại đây.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {items.map((item) => {
              const colors = resolveHabitColors(item.color, isDark);
              const href =
                item.type === "habit_entry"
                  ? `/habits/${item.target_id}`
                  : `/tasks/${item.target_id}`;
              const timeStr = new Date(item.occurred_at).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <li key={item.id}>
                  <Link
                    href={href}
                    className="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:opacity-80"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: colors.bg, color: colors.fg }}
                      >
                        {item.type === "habit_entry" ? (
                          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text-primary)]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[var(--text-secondary)]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-[var(--text-tertiary)]">
                      {timeStr}
                    </span>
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
