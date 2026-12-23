"use client";

import { AlertCircle, Check, Clock, Flag } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { useToggleDashboardTask } from "../hooks/useDashboard";
import type { TaskItem, TaskPriority } from "../types";

const PRIORITY_META: Record<TaskPriority, { label: string; className: string } | null> = {
  none: null,
  low: { label: "Thấp", className: "text-[var(--text-secondary)]" },
  medium: { label: "Trung bình", className: "text-[var(--accent-orange)]" },
  high: { label: "Cao", className: "text-[var(--accent-coral)]" },
};

interface DashboardTaskCardProps {
  task: TaskItem;
}

export function DashboardTaskCard({ task }: DashboardTaskCardProps) {
  const { toast } = useToast();
  const toggleTask = useToggleDashboardTask();

  const isCompleted = task.status === "completed";
  const priorityInfo = PRIORITY_META[task.priority];

  const handleToggle = async () => {
    try {
      await toggleTask.mutateAsync({ taskId: task.id, complete: !isCompleted });
      toast({
        title: !isCompleted
          ? `Đã hoàn thành "${task.title}"`
          : `Đã mở lại "${task.title}"`,
        variant: !isCompleted ? "success" : "info",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật nhiệm vụ",
        variant: "error",
      });
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-[56px] items-center justify-between gap-2.5 rounded-[var(--radius-md)] border bg-[var(--surface-card)] px-2.5 py-2 transition-colors duration-150 hover:border-[var(--border-strong)]",
        task.is_overdue && !isCompleted
          ? "border-[var(--accent-coral)]/70"
          : "border-[var(--border-subtle)]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {/* 40x40px touch target wrapping crisp 22x22px checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={
            isCompleted
              ? `Đánh dấu chưa hoàn thành nhiệm vụ ${task.title}`
              : `Hoàn thành nhiệm vụ ${task.title}`
          }
          disabled={toggleTask.isPending}
          onClick={handleToggle}
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
        >
          <span
            className={cn(
              "flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border-[1.5px] transition-all duration-150",
              isCompleted
                ? "border-[var(--accent-emerald)] bg-[var(--accent-emerald)] text-white"
                : "border-[var(--border-strong)] bg-[var(--surface-card)] text-transparent",
            )}
          >
            <Check
              className={cn("h-3.5 w-3.5", isCompleted && "hh-animate-pop")}
              strokeWidth={2.75}
              aria-hidden="true"
            />
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <Link
            href={`/tasks/${task.id}`}
            className={cn(
              "block truncate text-[14px] font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)] hover:underline",
              isCompleted && "line-through opacity-55",
            )}
          >
            {task.title}
          </Link>

          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--text-secondary)]">
            {task.due_date && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 tabular-nums",
                  task.is_overdue && !isCompleted && "font-semibold text-[var(--accent-coral)]",
                )}
              >
                {task.is_overdue && !isCompleted ? (
                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Clock className="h-3 w-3" aria-hidden="true" />
                )}
                {task.is_overdue && !isCompleted ? `Quá hạn (${task.due_date})` : task.due_date}
                {task.due_time ? ` · ${task.due_time.slice(0, 5)}` : ""}
              </span>
            )}

            {priorityInfo && (
              <span className={cn("inline-flex items-center gap-0.5 font-medium", priorityInfo.className)}>
                <Flag className="h-3 w-3" aria-hidden="true" />
                {priorityInfo.label}
              </span>
            )}
          </div>
        </div>
      </div>

      {isCompleted && <Badge variant="success">Xong</Badge>}
    </div>
  );
}
