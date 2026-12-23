"use client";

import { ArrowLeft, BarChart3, Check, Flame } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { HabitCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useCategories, useHabitReports } from "@/features/habits/hooks/useHabits";
import type { ReportsView } from "@/features/habits/types";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";

const WEEKDAYS_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

function getMondayLeadingPad(isoDate: string | undefined): number {
  if (!isoDate) return 0;
  const [y, m, d] = isoDate.split("-").map(Number);
  const dow = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1)).getUTCDay(); // 0=Sun..6=Sat
  return (dow + 6) % 7; // 0=Mon..6=Sun
}

export default function AnalyticsReportsPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [view, setView] = useState<ReportsView>("month");
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const categoriesQuery = useCategories();
  const reportsQuery = useHabitReports(view, undefined, categoryId);

  const categories = categoriesQuery.data ?? [];
  const report = reportsQuery.data;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/habits"
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Thói quen</span>
          </Link>
          <SegmentedControl<ReportsView>
            ariaLabel="Chế độ xem báo cáo"
            value={view}
            onChange={setView}
            options={[
              { value: "week", label: "Tuần" },
              { value: "month", label: "Tháng" },
              { value: "year", label: "Năm" },
            ]}
          />
        </div>

        {report && (
          <Badge variant="outline" className="tabular-nums">
            {report.period_start} → {report.period_end}
          </Badge>
        )}
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryId(null)}
          className={cn(
            "cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors",
            categoryId === null
              ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
              : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
          )}
        >
          Tất cả danh mục
        </button>
        {categories.map((cat) => {
          const active = categoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(active ? null : cat.id)}
              className={cn(
                "cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {reportsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <HabitCardSkeleton />
          <HabitCardSkeleton />
          <HabitCardSkeleton />
        </div>
      ) : reportsQuery.isError || !report ? (
        <ErrorState
          message="Không thể tải báo cáo tổng hợp."
          onRetry={() => reportsQuery.refetch()}
        />
      ) : report.items.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="h-6 w-6" aria-hidden="true" />}
          title="Chưa có dữ liệu báo cáo"
          description="Tạo và theo dõi thói quen để xem bản đồ nhiệt (heatmap) hoàn thành theo tuần, tháng và năm."
        />
      ) : view === "month" ? (
        /* HelloHabit-signature Mini-Calendar Grid for Month View (7-column Mon–Sun matrix per card) */
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {report.items.map((item) => {
            const colors = resolveHabitColors(item.color, isDark);
            const leadingPad = getMondayLeadingPad(item.cells[0]?.date);
            return (
              <Card
                key={item.habit_id}
                className="flex flex-col overflow-hidden transition-colors hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 px-3 py-2.5">
                  <Link
                    href={`/habits/${item.habit_id}?view=stats`}
                    className="flex min-w-0 items-center gap-1.5 hover:underline"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: colors.bg }}
                    />
                    <span className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {item.name}
                    </span>
                  </Link>
                  <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold tabular-nums text-[var(--text-primary)]">
                    <Check className="h-3 w-3 text-[var(--accent-emerald)]" aria-hidden="true" />
                    {item.completion_rate}%
                  </span>
                </div>

                <div className="p-3">
                  {/* Weekday column headers */}
                  <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[9px] font-semibold text-[var(--text-tertiary)]">
                    {WEEKDAYS_SHORT.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>

                  {/* True 7-column square mini-calendar heatmap */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: leadingPad }).map((_, idx) => (
                      <div key={`pad-${idx}`} aria-hidden="true" className="aspect-square" />
                    ))}
                    {item.cells.map((cell) => {
                      const isDone = cell.status === "completed";
                      const isPartial = cell.status === "partial";
                      const isSkip = cell.status === "skipped";
                      return (
                        <div
                          key={cell.date}
                          title={`${cell.date}: ${cell.amount} ${item.unit} (${cell.status})`}
                          className={cn(
                            "aspect-square rounded-[4px] border border-[var(--border-subtle)]/50 bg-[var(--surface-subtle)]/70",
                            isSkip && "border-dashed opacity-60",
                          )}
                          style={
                            isDone
                              ? { backgroundColor: colors.bg, borderColor: colors.bg }
                              : isPartial
                                ? { backgroundColor: colors.tint, borderColor: colors.bg }
                                : undefined
                          }
                        />
                      );
                    })}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)]/60 pt-2 text-[11px] text-[var(--text-secondary)]">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Flame
                        className={cn(
                          "h-3 w-3",
                          item.current_streak > 0
                            ? "text-[var(--accent-orange)]"
                            : "text-[var(--text-tertiary)]",
                        )}
                        aria-hidden="true"
                      />
                      Chuỗi: {item.current_streak}
                    </span>
                    <span className="tabular-nums">{item.unit}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Week & Year Contribution Heatmap Cards */
        <div className="space-y-3">
          {report.items.map((item) => {
            const colors = resolveHabitColors(item.color, isDark);
            return (
              <Card key={item.habit_id}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2.5">
                  <Link
                    href={`/habits/${item.habit_id}?view=stats`}
                    className="inline-flex items-center gap-2 hover:underline"
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: colors.bg }}
                    />
                    <CardTitle>{item.name}</CardTitle>
                  </Link>
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral" className="tabular-nums">
                      <Flame
                        className="h-3 w-3 text-[var(--accent-orange)]"
                        aria-hidden="true"
                      />
                      {item.current_streak}
                    </Badge>
                    <Badge variant="success" className="tabular-nums">
                      {item.completion_rate}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {view === "week" ? (
                    <div className="grid grid-cols-7 gap-2">
                      {item.cells.map((cell, idx) => {
                        const isDone = cell.status === "completed";
                        const isPartial = cell.status === "partial";
                        const isSkip = cell.status === "skipped";
                        return (
                          <div key={cell.date} className="flex flex-col items-center gap-1">
                            <span className="text-[10px] font-semibold text-[var(--text-secondary)]">
                              {WEEKDAYS_SHORT[idx] ?? cell.date.slice(8, 10)}
                            </span>
                            <div
                              title={`${cell.date}: ${cell.amount} ${item.unit} (${cell.status})`}
                              className={cn(
                                "h-8 w-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/70",
                                isSkip && "border-dashed",
                              )}
                              style={
                                isDone
                                  ? { backgroundColor: colors.bg, borderColor: colors.bg }
                                  : isPartial
                                    ? { backgroundColor: colors.tint, borderColor: colors.bg }
                                    : undefined
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Year 52-week horizontal contribution grid */
                    <div className="overflow-x-auto pb-1">
                      <div className="grid min-w-[640px] grid-flow-col grid-rows-7 gap-[3px]">
                        {item.cells.map((cell) => {
                          const isDone = cell.status === "completed";
                          const isPartial = cell.status === "partial";
                          return (
                            <div
                              key={cell.date}
                              title={`${cell.date}: ${cell.amount} ${item.unit} (${cell.status})`}
                              className="h-[10px] w-[10px] rounded-[2px] bg-[var(--surface-subtle)]"
                              style={
                                isDone
                                  ? { backgroundColor: colors.bg }
                                  : isPartial
                                    ? { backgroundColor: colors.tint }
                                    : undefined
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
