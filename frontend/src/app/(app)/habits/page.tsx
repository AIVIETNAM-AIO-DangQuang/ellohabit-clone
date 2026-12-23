"use client";

import { BarChart3, FolderKanban, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { HabitCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { GhostCardSlot } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CategoryManagerDialog } from "@/features/habits/components/CategoryManagerDialog";
import { HabitCard } from "@/features/habits/components/HabitCard";
import { HabitFormDialog } from "@/features/habits/components/HabitFormDialog";
import { useCategories, useHabits } from "@/features/habits/hooks/useHabits";
import type { Habit } from "@/features/habits/types";
import { cn } from "@/lib/utils";

type HabitTab = "active" | "archived";

export default function HabitsPage() {
  const [tab, setTab] = useState<HabitTab>("active");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);

  const isArchived = tab === "archived";
  const categoriesQuery = useCategories();
  const habitsQuery = useHabits(isArchived, selectedCategoryId);

  const categories = categoriesQuery.data ?? [];
  const habits = habitsQuery.data ?? [];

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <SegmentedControl<HabitTab>
          ariaLabel="Trạng thái thói quen"
          value={tab}
          onChange={setTab}
          options={[
            { value: "active", label: "Đang theo dõi" },
            { value: "archived", label: "Đã lưu trữ" },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/analytics/reports"
            aria-label="Xem báo cáo thói quen"
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
          >
            <BarChart3 className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span>Báo cáo</span>
          </Link>

          <Button
            variant="outline"
            size="sm"
            aria-label="Quản lý danh mục thói quen"
            onClick={() => setCategoryDialogOpen(true)}
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Danh mục</span>
          </Button>

          <Button
            variant="brand"
            size="sm"
            onClick={() => {
              setEditingHabit(null);
              setCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo thói quen</span>
          </Button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Lọc theo danh mục"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === null}
          onClick={() => setSelectedCategoryId(null)}
          className={cn(
            "cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors",
            selectedCategoryId === null
              ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
              : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
          )}
        >
          Tất cả
        </button>
        {categories.map((cat) => {
          const active = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategoryId(active ? null : cat.id)}
              className={cn(
                "cursor-pointer rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Main Content Area: Loading / Error / Empty / Success */}
      {habitsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          <HabitCardSkeleton />
          <HabitCardSkeleton />
          <HabitCardSkeleton />
          <HabitCardSkeleton />
        </div>
      ) : habitsQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách thói quen. Vui lòng thử lại."
          onRetry={() => habitsQuery.refetch()}
        />
      ) : habits.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" aria-hidden="true" />}
          title={
            isArchived
              ? "Chưa có thói quen nào được lưu trữ"
              : selectedCategoryId
                ? "Không có thói quen trong danh mục này"
                : "Bắt đầu hành trình xây dựng thói quen"
          }
          description={
            isArchived
              ? "Khi bạn lưu trữ một thói quen, toàn bộ dữ liệu và chuỗi dài nhất của nó vẫn được giữ lại tại đây."
              : "Tạo thói quen đầu tiên của bạn với mục tiêu theo ngày, tuần hoặc tháng và theo dõi chuỗi liên tục mỗi ngày."
          }
          actionLabel={!isArchived ? "Tạo thói quen đầu tiên" : undefined}
          onAction={
            !isArchived
              ? () => {
                  setEditingHabit(null);
                  setCreateOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={(target) => {
                setEditingHabit(target);
                setCreateOpen(true);
              }}
            />
          ))}
          {habits.length % 2 === 1 && <GhostCardSlot />}
        </div>
      )}

      {/* Create / Edit Habit Dialog */}
      <HabitFormDialog
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEditingHabit(null);
        }}
        categories={categories}
        habit={editingHabit}
      />

      {/* Category Manager Dialog */}
      <CategoryManagerDialog
        open={categoryDialogOpen}
        onClose={() => setCategoryDialogOpen(false)}
        categories={categories}
      />
    </div>
  );
}
