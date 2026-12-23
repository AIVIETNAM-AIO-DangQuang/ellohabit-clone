"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CalendarDays, CheckSquare, Repeat, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { DashboardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { DateStrip } from "@/components/layout/DateStrip";
import { Button } from "@/components/ui/button";
import { GhostCardSlot } from "@/components/ui/card";
import { DailyCompletionSummary } from "@/features/dashboard/components/DailyCompletionSummary";
import {
  DashboardHabitCard,
  type LoggedUndoPayload,
} from "@/features/dashboard/components/DashboardHabitCard";
import { DashboardSection } from "@/features/dashboard/components/DashboardSection";
import { DashboardTaskCard } from "@/features/dashboard/components/DashboardTaskCard";
import { QuickActionsBar, QuickActionsFab } from "@/features/dashboard/components/QuickActionsFab";
import { QuickTaskDialog } from "@/features/dashboard/components/QuickTaskDialog";
import { RecentActivityPanel } from "@/features/dashboard/components/RecentActivityPanel";
import { UpcomingRemindersPanel } from "@/features/dashboard/components/UpcomingRemindersPanel";
import { WeeklyProgressChart } from "@/features/dashboard/components/WeeklyProgressChart";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { deleteHabitEntryApi } from "@/features/habits/api";
import { HabitFormDialog } from "@/features/habits/components/HabitFormDialog";
import { habitKeys, useCategories } from "@/features/habits/hooks/useHabits";
import { getTodayLocalDate } from "@/lib/date-tz";
import { ApiRequestError } from "@/types/api";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function formatVietnameseDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const initialToday = useMemo(() => getTodayLocalDate(), []);
  const [selectedDate, setSelectedDate] = useState(initialToday);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [createHabitOpen, setCreateHabitOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  // Ephemeral HelloHabit-style Undo pill state
  const [undoPayload, setUndoPayload] = useState<LoggedUndoPayload | null>(null);
  const [isUndoing, setIsUndoing] = useState(false);
  const undoTimerRef = useRef<number | null>(null);

  const handleLoggedUndo = useCallback((payload: LoggedUndoPayload) => {
    setUndoPayload(payload);
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoPayload(null), 6000);
  }, []);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const handleUndoAction = async () => {
    if (!undoPayload || isUndoing) return;
    setIsUndoing(true);
    try {
      await deleteHabitEntryApi(undoPayload.habitId, undoPayload.entryId);
      setUndoPayload(null);
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: habitKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["analytics"] });
      toast({ title: `Đã hoàn tác: ${undoPayload.label}`, variant: "info" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể hoàn tác",
        variant: "error",
      });
    } finally {
      setIsUndoing(false);
    }
  };

  // Debounce search filter (250ms) to minimize API requests
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const dashboardQuery = useDashboard({
    date: selectedDate,
    search: debouncedSearch,
  });
  const categoriesQuery = useCategories(createHabitOpen);

  const data = dashboardQuery.data;
  const todayLocal = data?.today_local ?? initialToday;
  const isFutureDate = selectedDate > todayLocal;
  const formattedDate = formatVietnameseDate(selectedDate);

  const isCompletelyEmpty =
    Boolean(data) &&
    !debouncedSearch &&
    data!.daily_habits.length === 0 &&
    data!.other_habits.length === 0 &&
    data!.tasks.length === 0 &&
    data!.streak_summary.total_active_habits === 0;

  return (
    <div className="space-y-4">
      {/* 1. Flush Full-Bleed DateStrip immediately under TopAppBar (HelloHabit signature) */}
      <div className="-mx-3 -mt-4 sm:-mx-4">
        <DateStrip
          selectedDate={selectedDate}
          todayDate={todayLocal}
          onSelectDate={setSelectedDate}
          weekStartsOn={data?.week_starts_on ?? "monday"}
        />
      </div>

      {/* 2. Ultra-Compact Greeting + Search + Quick Actions Bar (keeps Habits above the fold!) */}
      <div className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3.5 py-2.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="truncate text-[15px] font-bold tracking-tight text-[var(--text-primary)]">
              {getTimeGreeting()}, {data?.greeting_name ?? "bạn"}
            </h2>
            <span className="inline-flex items-center gap-1 text-xs capitalize text-[var(--text-secondary)]">
              <CalendarDays className="h-3.5 w-3.5 text-[var(--brand-primary)]" aria-hidden="true" />
              {formattedDate}
            </span>
            {selectedDate !== todayLocal && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedDate(todayLocal)}
                className="h-6 px-2 text-[11px]"
              >
                Về Hôm nay
              </Button>
            )}
          </div>

          <div className="relative w-full sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm thói quen, nhiệm vụ..."
              aria-label="Tìm kiếm thói quen hoặc nhiệm vụ"
              className="h-8 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/70 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            />
          </div>
        </div>

        <QuickActionsBar
          onCreateHabit={() => setCreateHabitOpen(true)}
          onCreateTask={() => setCreateTaskOpen(true)}
        />
      </div>

      {/* 3. Main Content: Habits & Tasks FIRST (above the fold), Analytics & Activity BELOW */}
      {dashboardQuery.isLoading ? (
        <DashboardSkeleton />
      ) : dashboardQuery.isError || !data ? (
        <ErrorState
          title="Không thể tải Bảng điều khiển"
          message="Đã xảy ra lỗi khi kết nối máy chủ để tải dữ liệu hôm nay. Vui lòng thử lại."
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : (
        <div className="space-y-4">
          {isCompletelyEmpty ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" aria-hidden="true" />}
              title="Hôm nay của bạn đang sẵn sàng bắt đầu"
              description="Tạo thói quen hàng ngày hoặc thêm nhiệm vụ đầu tiên để theo dõi tiến độ, chuỗi liên tục và biểu đồ tuần."
              actionLabel="Tạo thói quen đầu tiên"
              onAction={() => setCreateHabitOpen(true)}
            />
          ) : (
            <>
              {/* Today's Daily Habits */}
              <DashboardSection
                title="Thói quen trong ngày"
                count={data.daily_habits.length}
                icon={<Sparkles className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />}
                rightSlot={
                  <Link
                    href="/habits"
                    className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    Tất cả thói quen
                  </Link>
                }
              >
                {data.daily_habits.length === 0 ? (
                  <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-4 text-center text-xs text-[var(--text-secondary)]">
                    {debouncedSearch
                      ? "Không có thói quen nào khớp từ khóa tìm kiếm."
                      : "Không có thói quen hàng ngày nào được lên lịch cho ngày này."}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {data.daily_habits.map((habit) => (
                      <DashboardHabitCard
                        key={habit.id}
                        habit={habit}
                        selectedDate={selectedDate}
                        isFutureDate={isFutureDate}
                        onLoggedUndo={handleLoggedUndo}
                      />
                    ))}
                    {data.daily_habits.length % 2 === 1 && <GhostCardSlot />}
                  </div>
                )}
              </DashboardSection>

              {/* Other Habits (Weekly / Monthly / Yearly / Days per Week) */}
              {data.other_habits.length > 0 && (
                <DashboardSection
                  title="Thói quen theo tuần / tháng"
                  count={data.other_habits.length}
                  icon={<Repeat className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />}
                >
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {data.other_habits.map((habit) => (
                      <DashboardHabitCard
                        key={habit.id}
                        habit={habit}
                        selectedDate={selectedDate}
                        isFutureDate={isFutureDate}
                        onLoggedUndo={handleLoggedUndo}
                      />
                    ))}
                    {data.other_habits.length % 2 === 1 && <GhostCardSlot />}
                  </div>
                </DashboardSection>
              )}

              {/* Today's Tasks */}
              <DashboardSection
                title="Nhiệm vụ trong ngày"
                count={data.tasks.length}
                icon={<CheckSquare className="h-4 w-4 text-[var(--accent-emerald)]" aria-hidden="true" />}
                rightSlot={
                  <div className="flex items-center gap-2.5">
                    <Link
                      href="/tasks"
                      className="text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                    >
                      Tất cả công việc
                    </Link>
                    <button
                      type="button"
                      onClick={() => setCreateTaskOpen(true)}
                      className="cursor-pointer text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      + Thêm nhiệm vụ
                    </button>
                  </div>
                }
              >
                {data.tasks.length === 0 ? (
                  <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-4 text-center text-xs text-[var(--text-secondary)]">
                    {debouncedSearch
                      ? "Không tìm thấy nhiệm vụ nào khớp từ khóa."
                      : "Không có nhiệm vụ nào đến hạn trong ngày này."}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    {data.tasks.map((task) => (
                      <DashboardTaskCard key={task.id} task={task} />
                    ))}
                    {data.tasks.length % 2 === 1 && <GhostCardSlot />}
                  </div>
                )}
              </DashboardSection>
            </>
          )}

          {/* Progress Overview, Streak Summary & Weekly Chart */}
          <DailyCompletionSummary
            dailySummary={data.daily_summary}
            streakSummary={data.streak_summary}
          />

          <WeeklyProgressChart
            days={data.weekly_progress}
            onSelectDate={setSelectedDate}
          />

          {/* Upcoming Reminders + Recent Activity */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <UpcomingRemindersPanel reminders={data.upcoming_reminders} />
            <RecentActivityPanel items={data.recent_activity} />
          </div>
        </div>
      )}

      {/* Column-Anchored Floating Chrome (Undo Pill + FAB) */}
      <QuickActionsFab
        onCreateHabit={() => setCreateHabitOpen(true)}
        onCreateTask={() => setCreateTaskOpen(true)}
        undoPayload={undoPayload}
        isUndoing={isUndoing}
        onUndo={handleUndoAction}
      />

      {/* Create Habit Modal */}
      <HabitFormDialog
        open={createHabitOpen}
        onClose={() => setCreateHabitOpen(false)}
        categories={categoriesQuery.data ?? []}
      />

      {/* Create Task Modal */}
      <QuickTaskDialog
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        defaultDate={selectedDate}
        taskLists={data?.task_lists ?? []}
      />
    </div>
  );
}
