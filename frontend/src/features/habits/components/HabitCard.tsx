"use client";

import {
  Archive,
  ArchiveRestore,
  Edit3,
  ExternalLink,
  Flame,
  MoreVertical,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { ProgressCard } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { HabitActionBox } from "@/features/habits/components/HabitActionBox";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { STREAK_UNIT_LABELS } from "../constants/presets";
import {
  useArchiveHabit,
  useCreateHabitEntry,
  useDeleteHabit,
  useUnarchiveHabit,
} from "../hooks/useHabits";
import type { Habit } from "../types";

interface HabitCardProps {
  habit: Habit;
  onEdit: (habit: Habit) => void;
}

export function HabitCard({ habit, onEdit }: HabitCardProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const createEntry = useCreateHabitEntry(habit.id);
  const archiveHabit = useArchiveHabit();
  const unarchiveHabit = useUnarchiveHabit();
  const deleteHabit = useDeleteHabit();

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const colors = resolveHabitColors(habit.color, isDark);
  const progress = habit.today_progress;
  const isArchived = Boolean(habit.archived_at);
  const isCompleted = Boolean(progress?.is_completed);
  const isSkipped = Boolean(progress?.is_skipped);
  const isExceeded = Boolean(progress?.is_exceeded);
  const ratio = progress?.progress_ratio ?? 0;

  const progressText = (() => {
    if (isSkipped) return "Bỏ qua";
    if (!progress) return `0 / ${habit.target_value} ${habit.unit}`;
    if (habit.tracking_type === "binary") {
      return isCompleted ? "1 / 1" : "0 / 1";
    }
    const unitLabel = habit.frequency_type === "days_per_week" ? "ngày" : habit.unit;
    return `${progress.total_amount} / ${progress.target_value} ${unitLabel}`;
  })();

  const handleQuickTrack = async () => {
    if (isArchived) return;
    try {
      const res = await createEntry.mutateAsync({
        status: "logged",
        source: "quick",
        amount: habit.tracking_type === "binary" ? 1 : habit.increment_step,
      });
      if (res.today_progress.is_completed) {
        toast({
          title: `Hoàn thành "${habit.name}"!`,
          description: `Chuỗi hiện tại: ${res.current_streak} ${STREAK_UNIT_LABELS[res.streak_unit] ?? "ngày"}`,
          variant: "success",
        });
      } else {
        toast({
          title: `Đã ghi +${habit.increment_step} ${habit.unit} cho "${habit.name}"`,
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

  const handleArchiveToggle = async () => {
    try {
      if (isArchived) {
        await unarchiveHabit.mutateAsync(habit.id);
        toast({ title: `Đã khôi phục "${habit.name}"`, variant: "success" });
      } else {
        await archiveHabit.mutateAsync(habit.id);
        toast({ title: `Đã lưu trữ "${habit.name}"`, variant: "info" });
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật trạng thái lưu trữ",
        variant: "error",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteHabit.mutateAsync(habit.id);
      setConfirmDeleteOpen(false);
      toast({ title: `Đã xóa "${habit.name}"`, variant: "info" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa thói quen",
        variant: "error",
      });
    }
  };

  const binaryDoneLocked = habit.tracking_type === "binary" && isCompleted;

  return (
    <>
      <ProgressCard progress={ratio} tintColor={colors.tint}>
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
            title={`Chuỗi hiện tại (${STREAK_UNIT_LABELS[habit.streak_unit] ?? "ngày"})`}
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

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Always visible on Mobile, Tablet & Desktop */}
          <span
            className={cn(
              "whitespace-nowrap text-[13px] font-semibold tabular-nums",
              isExceeded
                ? "text-[var(--accent-coral)]"
                : isCompleted
                  ? "text-[var(--accent-emerald)]"
                  : "text-[var(--text-primary)]",
            )}
          >
            {progressText}
          </span>

          {!isArchived && (
            <HabitActionBox
              progressRatio={ratio}
              isCompleted={isCompleted}
              isBinary={habit.tracking_type === "binary"}
              habitColor={colors.bg}
              habitFg={colors.fg}
              disabled={binaryDoneLocked}
              isLoading={createEntry.isPending}
              onClick={handleQuickTrack}
              ariaLabel={
                habit.tracking_type === "binary"
                  ? `Đánh dấu hoàn thành ${habit.name}`
                  : `Ghi thêm ${habit.increment_step} ${habit.unit} cho ${habit.name}`
              }
            />
          )}

          <DropdownMenu
            trigger={
              <span className="flex h-8 w-7 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text-primary)]">
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
              </span>
            }
            triggerAriaLabel={`Tùy chọn cho ${habit.name}`}
            items={[
              {
                id: "detail",
                label: "Xem chi tiết & Thống kê",
                icon: <ExternalLink className="h-4 w-4" aria-hidden="true" />,
                onSelect: () => {
                  window.location.href = `/habits/${habit.id}`;
                },
              },
              {
                id: "edit",
                label: "Chỉnh sửa thói quen",
                icon: <Edit3 className="h-4 w-4" aria-hidden="true" />,
                onSelect: () => onEdit(habit),
              },
              {
                id: "archive",
                label: isArchived ? "Khôi phục từ lưu trữ" : "Lưu trữ thói quen",
                icon: isArchived ? (
                  <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Archive className="h-4 w-4" aria-hidden="true" />
                ),
                onSelect: handleArchiveToggle,
              },
              {
                id: "delete",
                label: "Xóa thói quen",
                icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                destructive: true,
                onSelect: () => setConfirmDeleteOpen(true),
              },
            ]}
          />
        </div>
      </ProgressCard>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDelete}
        title={`Xóa thói quen "${habit.name}"?`}
        description="Toàn bộ lịch sử thực hiện, lời nhắc và thống kê chuỗi của thói quen này sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa vĩnh viễn"
        destructive
        isLoading={deleteHabit.isPending}
      />
    </>
  );
}
