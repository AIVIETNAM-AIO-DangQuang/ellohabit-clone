"use client";

import { Flame } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { ProgressCard } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { HabitActionBox } from "@/features/habits/components/HabitActionBox";
import { STREAK_UNIT_LABELS } from "@/features/habits/constants/presets";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { useDashboardTrackHabit } from "../hooks/useDashboard";
import type { DashboardHabitItem } from "../types";

export interface LoggedUndoPayload {
  habitId: string;
  habitName: string;
  habitColor: string;
  entryId: string;
  label: string;
}

interface DashboardHabitCardProps {
  habit: DashboardHabitItem;
  selectedDate: string;
  isFutureDate: boolean;
  onLoggedUndo?: (payload: LoggedUndoPayload) => void;
}

export function DashboardHabitCard({
  habit,
  selectedDate,
  isFutureDate,
  onLoggedUndo,
}: DashboardHabitCardProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();
  const trackHabit = useDashboardTrackHabit();

  const [numericOpen, setNumericOpen] = useState(false);
  const [numericAmount, setNumericAmount] = useState(String(habit.increment_step));

  const colors = resolveHabitColors(habit.color, isDark);
  const prog = habit.day_progress;
  const isCompleted = prog.is_completed;
  const isSkipped = prog.is_skipped;
  const isExceeded = prog.is_exceeded;
  const binaryLocked = habit.tracking_type === "binary" && isCompleted;

  const progressLabel = (() => {
    if (isSkipped) return "Bỏ qua";
    if (habit.tracking_type === "binary") {
      return isCompleted ? "1 / 1" : "0 / 1";
    }
    const unitText = habit.frequency_type === "days_per_week" ? "ngày" : habit.unit;
    return `${prog.total_amount} / ${prog.target_value} ${unitText}`;
  })();

  const handleQuickTrack = async () => {
    if (isFutureDate || binaryLocked) return;
    try {
      const res = await trackHabit.mutateAsync({
        habitId: habit.id,
        input: {
          entry_date: selectedDate,
          status: "logged",
          source: "quick",
          amount: habit.tracking_type === "binary" ? 1 : habit.increment_step,
        },
      });
      if (res.entry?.id && onLoggedUndo) {
        onLoggedUndo({
          habitId: habit.id,
          habitName: habit.name,
          habitColor: colors.bg,
          entryId: res.entry.id,
          label:
            habit.tracking_type === "binary"
              ? `Hoàn thành "${habit.name}"`
              : `+${habit.increment_step} ${habit.unit} · ${habit.name}`,
        });
      }
      if (res.today_progress.is_completed) {
        toast({
          title: `Hoàn thành "${habit.name}"!`,
          description: `Chuỗi hiện tại: ${res.current_streak} ${STREAK_UNIT_LABELS[res.streak_unit] ?? "ngày"}`,
          variant: "success",
        });
      } else if (!onLoggedUndo) {
        toast({
          title: `Đã cập nhật +${habit.increment_step} ${habit.unit} cho "${habit.name}"`,
          variant: "info",
        });
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể ghi nhận thói quen",
        variant: "error",
      });
    }
  };

  const handleNumericSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(numericAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      toast({ title: "Số lượng phải lớn hơn 0", variant: "warning" });
      return;
    }
    try {
      const res = await trackHabit.mutateAsync({
        habitId: habit.id,
        input: {
          entry_date: selectedDate,
          status: "logged",
          source: "manual",
          amount: numeric,
        },
      });
      setNumericOpen(false);
      if (res.entry?.id && onLoggedUndo) {
        onLoggedUndo({
          habitId: habit.id,
          habitName: habit.name,
          habitColor: colors.bg,
          entryId: res.entry.id,
          label: `+${numeric} ${habit.unit} · ${habit.name}`,
        });
      }
      toast({
        title: `Đã thêm +${numeric} ${habit.unit} cho "${habit.name}"`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật tiến độ",
        variant: "error",
      });
    }
  };

  return (
    <>
      <ProgressCard progress={prog.progress_ratio} tintColor={colors.tint}>
        {/* Left: HelloHabit signature text-only color pill + compact streak badge */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <Link
            href={`/habits/${habit.id}`}
            className="inline-flex h-8 max-w-full min-w-0 items-center rounded-[7px] px-2.5 text-[13.5px] font-semibold transition-opacity hover:opacity-88 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            style={{ backgroundColor: colors.bg, color: colors.fg }}
          >
            <span className={cn("truncate", isCompleted && "line-through opacity-80")}>
              {habit.name}
            </span>
          </Link>

          <span
            title={`Chuỗi hiện tại: ${habit.current_streak} ${STREAK_UNIT_LABELS[habit.streak_unit] ?? "ngày"}`}
            className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-1.5 text-xs font-semibold tabular-nums text-[var(--text-primary)] dark:bg-[#0d0d0d]"
          >
            <span>{habit.current_streak}</span>
            <Flame
              className={cn(
                "h-3.5 w-3.5",
                habit.current_streak > 0
                  ? "text-[var(--accent-orange)]"
                  : "text-[var(--text-tertiary)]",
              )}
              aria-hidden="true"
            />
          </span>
        </div>

        {/* Right: Always-visible progress readout (clickable for custom numeric entry) + Segmented Action Box */}
        <div className="flex shrink-0 items-center gap-2">
          {habit.tracking_type === "count" ? (
            <button
              type="button"
              disabled={isFutureDate}
              title={
                isFutureDate
                  ? "Không thể ghi nhận cho ngày tương lai"
                  : "Nhấn để nhập số lượng tùy chỉnh"
              }
              aria-label={`Nhập tiến độ số cho ${habit.name}`}
              onClick={() => {
                setNumericAmount(String(habit.increment_step));
                setNumericOpen(true);
              }}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-[var(--radius-xs)] px-1.5 py-1 text-[13px] font-semibold tabular-nums transition-colors hover:bg-[var(--surface-subtle)] disabled:cursor-not-allowed disabled:opacity-50",
                isExceeded
                  ? "text-[var(--accent-coral)]"
                  : isCompleted
                    ? "text-[var(--accent-emerald)]"
                    : "text-[var(--text-primary)]",
              )}
            >
              {progressLabel}
            </button>
          ) : (
            <span
              className={cn(
                "whitespace-nowrap text-[13px] font-semibold tabular-nums",
                isCompleted ? "text-[var(--accent-emerald)]" : "text-[var(--text-secondary)]",
              )}
            >
              {progressLabel}
            </span>
          )}

          <HabitActionBox
            progressRatio={prog.progress_ratio}
            isCompleted={isCompleted}
            isBinary={habit.tracking_type === "binary"}
            habitColor={colors.bg}
            habitFg={colors.fg}
            disabled={isFutureDate || binaryLocked}
            isLoading={trackHabit.isPending}
            title={
              isFutureDate
                ? "Chỉ có thể ghi nhận từ hôm nay trở về trước"
                : binaryLocked
                  ? "Đã hoàn thành trong ngày này"
                  : undefined
            }
            ariaLabel={
              habit.tracking_type === "binary"
                ? `Hoàn thành thói quen ${habit.name}`
                : `Tăng tiến độ ${habit.name} thêm ${habit.increment_step} ${habit.unit}`
            }
            onClick={handleQuickTrack}
          />
        </div>
      </ProgressCard>

      <Dialog
        open={numericOpen}
        onClose={() => setNumericOpen(false)}
        title={`Cập nhật tiến độ: ${habit.name}`}
        description={`Hiện tại: ${prog.total_amount} / ${prog.target_value} ${habit.unit} (${selectedDate})`}
        headerBg={colors.bg}
        headerFg={colors.fg}
        footer={
          <>
            <Button variant="secondary" onClick={() => setNumericOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleNumericSubmit}
              isLoading={trackHabit.isPending}
            >
              Cập nhật
            </Button>
          </>
        }
      >
        <form onSubmit={handleNumericSubmit} className="space-y-3">
          <Input
            type="number"
            step="any"
            label={`Số lượng cần thêm (${habit.unit})`}
            value={numericAmount}
            onChange={(e) => setNumericAmount(e.target.value)}
            autoFocus
          />
        </form>
      </Dialog>
    </>
  );
}
