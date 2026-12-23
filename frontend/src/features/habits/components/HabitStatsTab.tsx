"use client";

import { Award, BarChart3, CheckCircle2, Flame, TrendingUp } from "lucide-react";
import { useState } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { resolveHabitColors } from "@/lib/habit-colors";
import { STREAK_UNIT_LABELS } from "../constants/presets";
import { useHabitAnalytics } from "../hooks/useHabits";
import type { AnalyticsTimeframe, Habit } from "../types";

interface HabitStatsTabProps {
  habit: Habit;
}

const TIMEFRAME_OPTIONS: readonly { value: AnalyticsTimeframe; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "year", label: "Năm" },
  { value: "month", label: "Tháng" },
  { value: "week", label: "Tuần" },
  { value: "day", label: "Ngày" },
];

export function HabitStatsTab({ habit }: HabitStatsTabProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>("month");

  const analyticsQuery = useHabitAnalytics(habit.id, timeframe);
  const colors = resolveHabitColors(habit.color, isDark);

  const data = analyticsQuery.data;

  const headerControls = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <SegmentedControl
        ariaLabel="Khung thời gian thống kê"
        options={TIMEFRAME_OPTIONS}
        value={timeframe}
        onChange={setTimeframe}
      />
      {data && (
        <Badge variant="outline">
          {data.completed_periods} / {data.scheduled_periods} chu kỳ đạt mục tiêu
        </Badge>
      )}
    </div>
  );

  if (analyticsQuery.isLoading) {
    return (
      <div className="space-y-5">
        {headerControls}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      </div>
    );
  }

  if (analyticsQuery.isError || !data) {
    return (
      <div className="space-y-5">
        {headerControls}
        <ErrorState
          message="Không thể tải dữ liệu thống kê của thói quen."
          onRetry={() => analyticsQuery.refetch()}
        />
      </div>
    );
  }

  const unitLabel = STREAK_UNIT_LABELS[data.streak_unit] ?? "ngày";
  const maxChartValue = Math.max(
    habit.target_value,
    ...data.chart_points.map((p) => p.value),
    1,
  );
  const maxStreakLength = Math.max(
    ...data.streaks_history.map((s) => s.length),
    data.longest_streak,
    1,
  );

  return (
    <div className="space-y-5">
      {/* Timeframe Segmented Control */}
      {headerControls}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Chuỗi hiện tại</span>
              <Flame className="h-4 w-4 text-[var(--accent-orange)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {data.current_streak}{" "}
              <span className="text-sm font-normal text-[var(--text-secondary)]">{unitLabel}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Chuỗi dài nhất</span>
              <Award className="h-4 w-4 text-[var(--accent-gold)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {data.longest_streak}{" "}
              <span className="text-sm font-normal text-[var(--text-secondary)]">{unitLabel}</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Tỷ lệ hoàn thành</span>
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">{data.completion_rate}%</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Tổng / Trung bình</span>
              <TrendingUp className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {data.total_amount}{" "}
              <span className="text-sm font-normal text-[var(--text-secondary)]">{habit.unit}</span>
            </p>
            <p className="mt-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
              TB: {data.average_per_period} {habit.unit}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Biểu đồ tiến độ ({habit.unit})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.chart_points.length === 0 ? (
            <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
              Chưa có dữ liệu trong khung thời gian này.
            </p>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="relative flex min-w-[340px] gap-2">
                {/* Y-axis scale ticks */}
                <div
                  aria-hidden="true"
                  className="flex h-44 w-8 shrink-0 flex-col justify-between pb-5 pt-2 text-right text-[10px] font-medium tabular-nums text-[var(--text-tertiary)]"
                >
                  <span>{maxChartValue}</span>
                  <span>{Math.round(maxChartValue / 2)}</span>
                  <span>0</span>
                </div>

                <div
                  className="relative flex h-44 flex-1 items-end gap-1.5 pt-2"
                  role="img"
                  aria-label={`Biểu đồ tiến độ ${habit.name}`}
                >
                  {/* Goal Reference Dashed Line */}
                  {habit.target_value > 0 && (
                    <div
                      aria-hidden="true"
                      style={{
                        bottom: `calc(${Math.min(100, Math.round((habit.target_value / maxChartValue) * 100))}% * 0.82 + 20px)`,
                      }}
                      className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[var(--brand-primary)]/70"
                    >
                      <span className="absolute -top-4 right-0 rounded bg-[var(--surface-card)] px-1 text-[10px] font-semibold tabular-nums text-[var(--brand-primary)]">
                        Mục tiêu: {habit.target_value}
                      </span>
                    </div>
                  )}

                  {data.chart_points.map((pt) => {
                    const pct = Math.max(4, Math.round((pt.value / maxChartValue) * 100));
                    return (
                      <div
                        key={pt.date_key}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                        title={`${pt.label}: ${pt.value} ${habit.unit}`}
                      >
                        <div className="flex w-full flex-1 items-end justify-center">
                          <div
                            className="w-full max-w-[28px] rounded-t-[var(--radius-xs)] transition-all duration-300"
                            style={{
                              height: pt.value > 0 ? `${pct}%` : "4px",
                              backgroundColor:
                                pt.value > 0 ? colors.bg : "var(--surface-subtle)",
                              opacity: pt.completed ? 1 : pt.value > 0 ? 0.65 : 0.75,
                            }}
                          />
                        </div>
                        <span className="text-[10px] tabular-nums text-[var(--text-secondary)]">
                          {pt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Streak Visualization & Personal Records */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lịch sử chuỗi liên tục (Streaks)</CardTitle>
          </CardHeader>
          <CardContent>
            {data.streaks_history.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                Hoàn thành ngày đầu tiên để bắt đầu chuỗi của bạn!
              </p>
            ) : (
              <ul className="space-y-3">
                {data.streaks_history.slice(0, 6).map((seg, idx) => {
                  const widthPct = Math.max(12, Math.round((seg.length / maxStreakLength) * 100));
                  return (
                    <li key={`${seg.start_date}-${idx}`} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="tabular-nums text-[var(--text-secondary)]">
                          {seg.start_date} → {seg.end_date}
                        </span>
                        <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                          {seg.length} {unitLabel}
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${widthPct}%`, backgroundColor: colors.bg }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kỷ lục cá nhân (Personal Records)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/60 px-3.5 py-2.5 text-sm">
              <span className="text-[var(--text-secondary)]">Kỷ lục ngày cao nhất</span>
              <span className="font-semibold tabular-nums">
                {data.daily_record} {habit.unit}
                {data.daily_record_date ? ` (${data.daily_record_date})` : ""}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/60 px-3.5 py-2.5 text-sm">
              <span className="text-[var(--text-secondary)]">Kỷ lục tuần cao nhất</span>
              <span className="font-semibold tabular-nums">
                {data.weekly_record} {habit.unit}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/60 px-3.5 py-2.5 text-sm">
              <span className="text-[var(--text-secondary)]">Kỷ lục tháng cao nhất</span>
              <span className="font-semibold tabular-nums">
                {data.monthly_record} {habit.unit}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
