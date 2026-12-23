"use client";

import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Bell,
  CalendarDays,
  Edit3,
  Flame,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { cn } from "@/lib/utils";
import { HabitActivityTab } from "@/features/habits/components/HabitActivityTab";
import { HabitFormDialog } from "@/features/habits/components/HabitFormDialog";
import { HabitIcon } from "@/features/habits/components/HabitIcon";
import { HabitStatsTab } from "@/features/habits/components/HabitStatsTab";
import { HabitTrackTab } from "@/features/habits/components/HabitTrackTab";
import {
  FREQUENCY_TYPE_LABELS,
  GOAL_PERIOD_LABELS,
  STREAK_UNIT_LABELS,
} from "@/features/habits/constants/presets";
import {
  useArchiveHabit,
  useCategories,
  useDeleteHabit,
  useHabit,
  useUnarchiveHabit,
} from "@/features/habits/hooks/useHabits";
import { resolveHabitColors } from "@/lib/habit-colors";
import { ApiRequestError } from "@/types/api";

type DetailTab = "track" | "stats" | "activity";

export default function HabitDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const habitId = params.id;
  const initialView = (searchParams.get("view") as DetailTab | null) ?? "track";
  const [activeTab, setActiveTab] = useState<DetailTab>(
    ["track", "stats", "activity"].includes(initialView) ? initialView : "track",
  );
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const habitQuery = useHabit(habitId);
  const categoriesQuery = useCategories();
  const archiveHabit = useArchiveHabit();
  const unarchiveHabit = useUnarchiveHabit();
  const deleteHabit = useDeleteHabit();

  const handleTabChange = (next: DetailTab) => {
    setActiveTab(next);
    router.replace(`/habits/${habitId}?view=${next}`, { scroll: false });
  };

  if (habitQuery.isLoading) {
    return (
      <div className="space-y-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
    );
  }

  if (habitQuery.isError || !habitQuery.data) {
    return (
      <ErrorState
        title="Không tìm thấy thói quen"
        message="Thói quen này không tồn tại hoặc bạn không có quyền truy cập."
        onRetry={() => habitQuery.refetch()}
      />
    );
  }

  const habit = habitQuery.data;
  const colors = resolveHabitColors(habit.color, isDark);
  const isArchived = Boolean(habit.archived_at);
  const unitLabel = STREAK_UNIT_LABELS[habit.streak_unit] ?? "ngày";

  const handleArchiveToggle = async () => {
    try {
      if (isArchived) {
        await unarchiveHabit.mutateAsync(habit.id);
        toast({ title: "Đã khôi phục thói quen", variant: "success" });
      } else {
        await archiveHabit.mutateAsync(habit.id);
        toast({ title: "Đã lưu trữ thói quen", variant: "info" });
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật trạng thái",
        variant: "error",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteHabit.mutateAsync(habit.id);
      toast({ title: `Đã xóa "${habit.name}"`, variant: "info" });
      router.push("/habits");
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa thói quen",
        variant: "error",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Contextual Habit Banner Header with Integrated Underline Sub-Tabs (HelloHabit signature) */}
      <div
        className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)]"
        style={{ backgroundColor: colors.bg, color: colors.fg }}
      >
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <Link
                href="/habits"
                className="inline-flex items-center gap-1.5 text-xs font-medium opacity-85 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quay lại danh sách thói quen</span>
              </Link>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-black/10">
                  <HabitIcon name={habit.icon} className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-bold">{habit.name}</h2>
                  {habit.description && (
                    <p className="mt-0.5 text-sm opacity-85">{habit.description}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium">
                <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-black/10 px-2.5 py-1">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  Chuỗi: {habit.current_streak} {unitLabel} (Kỷ lục: {habit.longest_streak})
                </span>
                <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-black/10 px-2.5 py-1">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {GOAL_PERIOD_LABELS[habit.goal_period]} · {FREQUENCY_TYPE_LABELS[habit.frequency_type]}
                </span>
                {habit.reminders.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-black/10 px-2.5 py-1">
                    <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                    {habit.reminders.length} lời nhắc
                  </span>
                )}
                {isArchived && <Badge variant="warning">Đã lưu trữ</Badge>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Chỉnh sửa</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleArchiveToggle}
                isLoading={archiveHabit.isPending || unarchiveHabit.isPending}
              >
                {isArchived ? (
                  <>
                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Khôi phục</span>
                  </>
                ) : (
                  <>
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Lưu trữ</span>
                  </>
                )}
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Flush Underline Sub-Tabs */}
        <div
          role="tablist"
          aria-label="Chế độ xem chi tiết thói quen"
          className="grid grid-cols-3 border-t border-black/10 bg-black/5"
        >
          {(
            [
              { value: "track", label: "Theo dõi" },
              { value: "stats", label: "Thống kê & Chuỗi" },
              { value: "activity", label: "Lịch sử hoạt động" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.value)}
                className={cn(
                  "relative cursor-pointer px-3 py-3 text-center text-xs font-semibold transition-opacity sm:text-sm",
                  active ? "opacity-100" : "opacity-65 hover:opacity-90",
                )}
              >
                <span>{tab.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 bottom-0 h-[3px] rounded-t-full bg-current"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === "track" && <HabitTrackTab habit={habit} />}
      {activeTab === "stats" && <HabitStatsTab habit={habit} />}
      {activeTab === "activity" && <HabitActivityTab habit={habit} />}

      {/* Edit & Delete Modals */}
      <HabitFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        categories={categoriesQuery.data ?? []}
        habit={habit}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title={`Xóa thói quen "${habit.name}"?`}
        description="Toàn bộ lịch sử hoạt động và thống kê của thói quen này sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa vĩnh viễn"
        destructive
        isLoading={deleteHabit.isPending}
      />
    </div>
  );
}
