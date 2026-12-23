"use client";

import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Repeat,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { DashboardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Switch } from "@/components/ui/switch";
import { CalendarMonthView } from "@/features/calendar/components/CalendarMonthView";
import { CalendarTimeGrid } from "@/features/calendar/components/CalendarTimeGrid";
import { EventDetailDialog } from "@/features/calendar/components/EventDetailDialog";
import { useCalendar } from "@/features/calendar/hooks/useCalendar";
import type { CalendarEvent, CalendarView } from "@/features/calendar/types";
import { shiftAnchorDate } from "@/features/calendar/utils/calendar-layout";
import { TaskFormDialog } from "@/features/tasks/components/TaskFormDialog";
import { useTaskLists } from "@/features/tasks/hooks/useTasks";
import { getTodayLocalDate } from "@/lib/date-tz";
import { resolveHabitColors } from "@/lib/habit-colors";

export default function CalendarPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const initialToday = useMemo(() => getTodayLocalDate(), []);

  const [view, setView] = useState<CalendarView>("week");
  const [anchorDate, setAnchorDate] = useState(initialToday);
  const [includeCompleted, setIncludeCompleted] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [slotDate, setSlotDate] = useState(initialToday);
  const [slotTime, setSlotTime] = useState("");

  // Default to Day view on narrow mobile screens (< 768px)
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setView("day");
    }
  }, []);

  const calendarQuery = useCalendar({ view, anchorDate, includeCompleted });
  const listsQuery = useTaskLists(createTaskOpen);

  const data = calendarQuery.data;
  const todayLocal = data?.today_local ?? initialToday;

  const handleCreateAtSlot = (date: string, hhmm: string) => {
    setSlotDate(date);
    setSlotTime(hhmm);
    setCreateTaskOpen(true);
  };

  const handleJumpToDay = (date: string) => {
    setAnchorDate(date);
    setView("day");
  };

  return (
    <div className="space-y-5">
      {/* Calendar Header & Navigation (compact 1-2 rows on Mobile) */}
      <div className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
          <SegmentedControl<CalendarView>
            ariaLabel="Chế độ xem lịch"
            value={view}
            onChange={setView}
            options={[
              { value: "day", label: "Ngày" },
              { value: "week", label: "Tuần" },
              { value: "month", label: "Tháng" },
            ]}
          />

          <Button
            variant="brand"
            size="sm"
            className="sm:hidden"
            onClick={() => {
              setSlotDate(anchorDate);
              setSlotTime("");
              setCreateTaskOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo</span>
          </Button>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              aria-label="Kỳ trước"
              onClick={() => setAnchorDate((prev) => shiftAnchorDate(prev, view, -1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAnchorDate(todayLocal)}
              disabled={anchorDate === todayLocal}
            >
              Hôm nay
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Kỳ tiếp theo"
              onClick={() => setAnchorDate((prev) => shiftAnchorDate(prev, view, 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {data && (
            <Badge variant="outline" className="hidden tabular-nums sm:inline-flex">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {data.window_start === data.window_end
                ? data.window_start
                : `${data.window_start} → ${data.window_end}`}
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Hiện mục đã hoàn thành
            </span>
            <Switch
              checked={includeCompleted}
              onCheckedChange={setIncludeCompleted}
              ariaLabel="Hiện mục đã hoàn thành trên lịch"
            />
          </div>

          <Button
            variant="brand"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => {
              setSlotDate(anchorDate);
              setSlotTime("");
              setCreateTaskOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo công việc</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      {calendarQuery.isLoading ? (
        <DashboardSkeleton />
      ) : calendarQuery.isError || !data ? (
        <ErrorState
          title="Không thể tải Lịch"
          message="Đã xảy ra lỗi khi tải lịch trình thói quen và công việc."
          onRetry={() => calendarQuery.refetch()}
        />
      ) : (
        <div className="space-y-5">
          {view === "month" ? (
            <CalendarMonthView
              days={data.daily_summaries}
              allDayItems={data.all_day_items}
              timedBlocks={data.timed_blocks}
              weekStartsOn={data.week_starts_on}
              onSelectEvent={setSelectedEvent}
              onJumpToDay={handleJumpToDay}
            />
          ) : (
            <CalendarTimeGrid
              days={data.daily_summaries}
              allDayItems={data.all_day_items}
              timedBlocks={data.timed_blocks}
              onSelectEvent={setSelectedEvent}
              onCreateAtSlot={handleCreateAtSlot}
              onJumpToDay={view === "week" ? handleJumpToDay : undefined}
            />
          )}

          {/* Upcoming Activities Panel */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
                <span>Hoạt động sắp tới trong kỳ</span>
              </CardTitle>
              <Badge variant="neutral">{data.upcoming_items.length}</Badge>
            </CardHeader>
            <CardContent className="pt-2">
              {data.upcoming_items.length === 0 ? (
                <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-subtle)] px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
                  Không có hoạt động sắp tới nào chưa hoàn thành trong khung lịch đang xem.
                </p>
              ) : (
                <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {data.upcoming_items.map((item) => {
                    const colors = resolveHabitColors(item.color, isDark);
                    return (
                      <li key={`up-${item.id}`}>
                        <button
                          type="button"
                          onClick={() => setSelectedEvent(item)}
                          className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--surface-subtle)]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ backgroundColor: colors.bg }}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[var(--text-primary)]">
                                {item.title}
                              </p>
                              <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                                {item.date}
                                {item.start_time ? ` · ${item.start_time.slice(0, 5)}` : " · Cả ngày"}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            {item.is_virtual && (
                              <Repeat className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                            )}
                            <Badge variant="outline">
                              {item.kind === "habit" ? "Thói quen" : "Công việc"}
                            </Badge>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Event Detail Modal */}
      <EventDetailDialog
        event={selectedEvent}
        todayLocal={todayLocal}
        onClose={() => setSelectedEvent(null)}
      />

      {/* Quick Create Task Modal from Calendar Slot */}
      <TaskFormDialog
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        taskLists={listsQuery.data ?? []}
        defaultDate={slotDate}
        defaultTime={slotTime}
      />
    </div>
  );
}
