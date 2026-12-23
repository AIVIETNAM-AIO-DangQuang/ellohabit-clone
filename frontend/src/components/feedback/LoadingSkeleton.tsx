import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]",
        className,
      )}
      {...props}
    />
  );
}

export function HabitCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải thẻ thói quen"
      className="flex h-14 items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5"
    >
      <div className="flex items-center gap-2">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-7 w-11" />
      </div>
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-4 w-14" />
        <Skeleton className="h-9 w-9" />
      </div>
    </div>
  );
}

export function TaskCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải thẻ tác vụ"
      className="flex h-14 items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3"
    >
      <div className="flex items-center gap-3">
        <Skeleton className="h-6 w-6" />
        <Skeleton className="h-4 w-40" />
      </div>
      <Skeleton className="h-5 w-14" />
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Đang tải thẻ thống kê"
      className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4"
    >
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="mt-3 h-7 w-16" />
      <Skeleton className="mt-2 h-3 w-32" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Đang tải bảng điều khiển">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <HabitCardSkeleton />
        <HabitCardSkeleton />
        <HabitCardSkeleton />
        <HabitCardSkeleton />
      </div>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <TaskCardSkeleton />
        <TaskCardSkeleton />
      </div>
    </div>
  );
}
