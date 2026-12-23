"use client";

import { Award, CheckCircle2, Flame, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { STREAK_UNIT_LABELS } from "@/features/habits/constants/presets";
import type { DailySummary, StreakSummary } from "../types";

interface DailyCompletionSummaryProps {
  dailySummary: DailySummary;
  streakSummary: StreakSummary;
}

export function DailyCompletionSummary({
  dailySummary,
  streakSummary,
}: DailyCompletionSummaryProps) {
  const clampedPct = Math.max(0, Math.min(100, Math.round(dailySummary.completion_rate)));
  const unitLabel = STREAK_UNIT_LABELS[streakSummary.best_current_streak_unit] ?? "ngày";

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {/* Section 3: Daily Progress Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                Tiến độ trong ngày
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                  {dailySummary.completion_rate}%
                </span>
                <span className="text-sm tabular-nums text-[var(--text-secondary)]">
                  ({dailySummary.completed_count}/{dailySummary.total_count} mục hoàn thành)
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-emerald-100 text-[var(--accent-emerald)] dark:bg-emerald-950/60">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Tỷ lệ hoàn thành trong ngày"
            aria-valuenow={clampedPct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
          >
            <div
              className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300 ease-out"
              style={{ width: `${clampedPct}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
            <span className="tabular-nums">
              Thói quen:{" "}
              <strong className="text-[var(--text-primary)]">
                {dailySummary.habits_completed}/{dailySummary.habits_total}
              </strong>
            </span>
            <span className="tabular-nums">
              Nhiệm vụ:{" "}
              <strong className="text-[var(--text-primary)]">
                {dailySummary.tasks_completed}/{dailySummary.tasks_total}
              </strong>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Section 6: Current Streak Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
                Chuỗi thực hiện hiện tại
              </p>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">
                  {streakSummary.best_current_streak}
                </span>
                <span className="text-sm text-[var(--text-secondary)]">{unitLabel} liên tiếp</span>
              </div>
              <p className="mt-1 truncate text-xs text-[var(--text-secondary)]">
                {streakSummary.best_current_streak_habit_name
                  ? `Dẫn đầu: ${streakSummary.best_current_streak_habit_name}`
                  : "Hoàn thành thói quen hôm nay để bắt đầu chuỗi"}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-amber-100 text-[var(--accent-orange)] dark:bg-amber-950/60">
              <Flame className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              Đang giữ chuỗi:{" "}
              <strong className="text-[var(--text-primary)]">
                {streakSummary.active_streaks_count}/{streakSummary.total_active_habits}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Award className="h-3.5 w-3.5 text-[var(--accent-gold)]" aria-hidden="true" />
              Kỷ lục cao nhất:{" "}
              <strong className="text-[var(--text-primary)]">
                {streakSummary.best_longest_streak}
              </strong>
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
