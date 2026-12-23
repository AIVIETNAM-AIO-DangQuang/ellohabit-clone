"use client";

import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Repeat,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useDashboardTrackHabit } from "@/features/dashboard/hooks/useDashboard";
import { useCompleteTaskMutation, useReopenTaskMutation } from "@/features/tasks/hooks/useTasks";
import { resolveHabitColors } from "@/lib/habit-colors";
import { ApiRequestError } from "@/types/api";
import type { CalendarEvent } from "../types";

interface EventDetailDialogProps {
  event: CalendarEvent | null;
  todayLocal: string;
  onClose: () => void;
}

export function EventDetailDialog({ event, todayLocal, onClose }: EventDetailDialogProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const completeTask = useCompleteTaskMutation();
  const reopenTask = useReopenTaskMutation();
  const trackHabit = useDashboardTrackHabit();

  if (!event) return null;

  const colors = resolveHabitColors(event.color, isDark);
  const detailHref =
    event.kind === "habit" ? `/habits/${event.source_id}` : `/tasks/${event.source_id}`;
  const isFutureHabit = event.kind === "habit" && event.date > todayLocal;

  const handleToggleComplete = async () => {
    try {
      if (event.kind === "task") {
        if (event.is_virtual) return;
        if (event.is_completed) {
          await reopenTask.mutateAsync(event.source_id);
          toast({ title: `Đã mở lại "${event.title}"`, variant: "info" });
        } else {
          const res = await completeTask.mutateAsync(event.source_id);
          toast({
            title: `Hoàn thành "${event.title}"!`,
            description: res.next_task
              ? `Đã tạo lần lặp kế tiếp vào ngày ${res.next_task.due_date}.`
              : undefined,
            variant: "success",
          });
        }
        onClose();
      } else {
        if (isFutureHabit || event.is_completed) return;
        await trackHabit.mutateAsync({
          habitId: event.source_id,
          input: { entry_date: event.date, status: "logged", source: "quick" },
        });
        toast({ title: `Đã ghi nhận "${event.title}" ngày ${event.date}`, variant: "success" });
        onClose();
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật trạng thái",
        variant: "error",
      });
    }
  };

  return (
    <Dialog
      open={Boolean(event)}
      onClose={onClose}
      title={event.title}
      description={
        event.kind === "habit"
          ? "Thói quen theo lịch"
          : event.is_virtual
            ? "Công việc lặp lại (dự phóng trên lịch)"
            : "Công việc"
      }
      headerBg={colors.bg}
      headerFg={colors.fg}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <Link
            href={detailHref}
            onClick={onClose}
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mở trang chi tiết</span>
          </Link>

          {!event.is_virtual && (
            <Button
              variant={event.is_completed ? "secondary" : "primary"}
              size="sm"
              disabled={isFutureHabit || (event.kind === "habit" && event.is_completed)}
              isLoading={completeTask.isPending || reopenTask.isPending || trackHabit.isPending}
              onClick={handleToggleComplete}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {event.kind === "task"
                  ? event.is_completed
                    ? "Mở lại công việc"
                    : "Hoàn thành công việc"
                  : event.is_completed
                    ? "Đã hoàn thành"
                    : "Ghi nhận thói quen"}
              </span>
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-3 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              event.is_completed
                ? "success"
                : event.is_overdue
                  ? "danger"
                  : event.status === "skipped"
                    ? "warning"
                    : "neutral"
            }
          >
            {event.is_completed
              ? "Đã hoàn thành"
              : event.is_overdue
                ? "Quá hạn"
                : event.status === "skipped"
                  ? "Đã bỏ qua"
                  : event.is_virtual
                    ? "Dự kiến lặp"
                    : "Đang chờ"}
          </Badge>

          {event.is_multi_day && <Badge variant="outline">Nhiều ngày</Badge>}
          {event.recurrence_id && (
            <Badge variant="outline">
              <Repeat className="h-3 w-3" aria-hidden="true" />
              Lặp định kỳ
            </Badge>
          )}
        </div>

        <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
          <p className="inline-flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {event.is_multi_day
                ? `${event.span_start_date} → ${event.span_end_date}`
                : event.date}
            </span>
          </p>

          {!event.is_all_day && event.start_time && (
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                {event.start_time.slice(0, 5)}
                {event.end_time ? ` – ${event.end_time.slice(0, 5)}` : ""}
              </span>
            </p>
          )}

          {event.priority && event.priority !== "none" && (
            <p className="flex items-center gap-2">
              <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ưu tiên: {event.priority}</span>
            </p>
          )}

          {event.category && (
            <p className="flex items-center gap-2">
              <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Danh mục: {event.category}</span>
            </p>
          )}

          {event.progress_text && (
            <p className="font-medium text-[var(--text-primary)]">Tiến độ: {event.progress_text}</p>
          )}
        </div>

        {event.description && (
          <p className="rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]/60 p-3 text-xs text-[var(--text-primary)]">
            {event.description}
          </p>
        )}

        {isFutureHabit && (
          <p className="text-xs text-[var(--text-tertiary)]">
            Thói quen chỉ có thể được ghi nhận từ hôm nay trở về trước.
          </p>
        )}
      </div>
    </Dialog>
  );
}
