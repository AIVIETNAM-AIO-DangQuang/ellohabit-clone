"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Hash,
  Minus,
  Plus,
  SkipForward,
  Target,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getTodayLocalDate } from "@/lib/date-tz";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { STREAK_UNIT_LABELS, WEEKDAY_OPTIONS } from "../constants/presets";
import {
  useCreateHabitEntry,
  useDeleteHabitEntry,
  useHabitAnalytics,
  useHabitEntries,
} from "../hooks/useHabits";
import type { Habit } from "../types";

const SOURCE_LABELS_VI: Record<string, string> = {
  quick: "Ghi nhanh",
  manual: "Nhập tay",
  timer: "Bộ hẹn giờ",
};

interface HabitTrackTabProps {
  habit: Habit;
}

function addDays(isoDate: string, delta: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function getMondayOffset(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const jsDay = new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay(); // 0=Sun..6=Sat
  return (jsDay + 6) % 7; // 0=Mon..6=Sun
}

export function HabitTrackTab({ habit }: HabitTrackTabProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const today = getTodayLocalDate();
  const [selectedDate, setSelectedDate] = useState(today);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualAmount, setManualAmount] = useState(String(habit.increment_step));
  const [manualNote, setManualNote] = useState("");

  const analyticsQuery = useHabitAnalytics(habit.id, "month", selectedDate);
  const dayEntriesQuery = useHabitEntries(habit.id, {
    start_date: selectedDate,
    end_date: selectedDate,
    limit: 50,
  });

  const createEntry = useCreateHabitEntry(habit.id);
  const deleteEntry = useDeleteHabitEntry(habit.id);

  const colors = resolveHabitColors(habit.color, isDark);
  const isArchived = Boolean(habit.archived_at);
  const dayEntries = dayEntriesQuery.data?.items ?? [];
  const loggedEntries = dayEntries.filter((e) => e.status === "logged");
  const isDaySkipped = dayEntries.some((e) => e.status === "skipped");
  const dayTotal = loggedEntries.reduce((sum, e) => sum + e.amount, 0);
  const dayRatio = Math.min(1, dayTotal / Math.max(1, habit.target_value));
  const isDayCompleted =
    !isDaySkipped &&
    (habit.goal_direction === "positive"
      ? dayTotal >= habit.target_value
      : dayTotal <= habit.target_value && selectedDate < today);
  const isBeforeStart = selectedDate < habit.start_date;
  const isFuture = selectedDate > today;
  const canMutateDate = !isArchived && !isBeforeStart && !isFuture;

  const handleQuickAdd = async () => {
    if (!canMutateDate) return;
    try {
      await createEntry.mutateAsync({
        entry_date: selectedDate,
        status: "logged",
        source: "quick",
        amount: habit.tracking_type === "binary" ? 1 : habit.increment_step,
      });
      toast({
        title:
          habit.tracking_type === "binary"
            ? `Đã đánh dấu hoàn thành ngày ${selectedDate}`
            : `Đã thêm +${habit.increment_step} ${habit.unit}`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể ghi nhận",
        variant: "error",
      });
    }
  };

  const handleDecrementLatest = async () => {
    if (!canMutateDate || loggedEntries.length === 0) return;
    const latest = loggedEntries[0];
    if (!latest) return;
    try {
      await deleteEntry.mutateAsync(latest.id);
      toast({ title: "Đã hoàn tác mục ghi nhận gần nhất", variant: "info" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể hoàn tác",
        variant: "error",
      });
    }
  };

  const handleSkipDay = async () => {
    if (!canMutateDate) return;
    try {
      await createEntry.mutateAsync({
        entry_date: selectedDate,
        status: "skipped",
        source: "manual",
      });
      toast({
        title: `Đã đánh dấu bỏ qua ngày ${selectedDate}`,
        description: "Chuỗi hiện tại của bạn vẫn được bảo toàn.",
        variant: "info",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể đánh dấu bỏ qua",
        variant: "error",
      });
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(manualAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      toast({ title: "Số lượng phải lớn hơn 0", variant: "warning" });
      return;
    }
    try {
      await createEntry.mutateAsync({
        entry_date: selectedDate,
        status: "logged",
        source: "manual",
        amount: habit.tracking_type === "binary" ? 1 : numeric,
        note: manualNote.trim() || null,
      });
      setManualOpen(false);
      setManualNote("");
      toast({ title: "Đã lưu mục hoạt động", variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu hoạt động",
        variant: "error",
      });
    }
  };

  const monthCells = analyticsQuery.data?.month_cells ?? [];
  const leadingPad = monthCells.length > 0 ? getMondayOffset(monthCells[0]!.date) : 0;

  return (
    <div className="space-y-5">
      {/* Top Progress & Segmented Action Control */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span>Ngày {selectedDate}</span>
              {selectedDate === today && <Badge variant="brand">Hôm nay</Badge>}
              {isDaySkipped && <Badge variant="warning">Đã bỏ qua</Badge>}
              {isDayCompleted && <Badge variant="success">Đạt mục tiêu</Badge>}
            </CardTitle>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Mục tiêu: {habit.target_value} {habit.unit} · Chuỗi hiện tại:{" "}
              <strong className="tabular-nums text-[var(--text-primary)]">
                {habit.current_streak} {STREAK_UNIT_LABELS[habit.streak_unit] ?? "ngày"}
              </strong>
            </p>
          </div>

          {/* Date Navigation */}
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              aria-label="Ngày trước"
              onClick={() => setSelectedDate((prev) => addDays(prev, -1))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDate(today)}
              disabled={selectedDate === today}
            >
              Hôm nay
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="Ngày tiếp theo"
              disabled={selectedDate >= today}
              onClick={() => setSelectedDate((prev) => addDays(prev, 1))}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Signature Segmented Progress Box */}
          <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-300"
              style={{ width: `${Math.round(dayRatio * 100)}%`, backgroundColor: colors.tint }}
            />
            <div className="relative z-10 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] font-bold tabular-nums"
                  style={{ backgroundColor: colors.bg, color: colors.fg }}
                >
                  <Flame className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {dayTotal}{" "}
                    <span className="text-sm font-medium text-[var(--text-secondary)]">
                      / {habit.target_value} {habit.unit}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {isBeforeStart
                      ? `Ngày này trước ngày bắt đầu (${habit.start_date}).`
                      : isArchived
                        ? "Thói quen đang được lưu trữ (chỉ xem)."
                        : `${Math.round(dayRatio * 100)}% mục tiêu ngày`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={!canMutateDate || loggedEntries.length === 0 || deleteEntry.isPending}
                  onClick={handleDecrementLatest}
                  aria-label="Hoàn tác mục gần nhất"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </Button>

                <Button
                  variant="primary"
                  size="md"
                  disabled={
                    !canMutateDate || (habit.tracking_type === "binary" && loggedEntries.length > 0)
                  }
                  isLoading={createEntry.isPending}
                  onClick={handleQuickAdd}
                >
                  {habit.tracking_type === "binary" ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{loggedEntries.length > 0 ? "Đã hoàn thành" : "Hoàn thành"}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        +{habit.increment_step} {habit.unit}
                      </span>
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  size="md"
                  disabled={
                    !canMutateDate || (habit.tracking_type === "binary" && loggedEntries.length > 0)
                  }
                  onClick={() => {
                    setManualAmount(String(habit.increment_step));
                    setManualOpen(true);
                  }}
                >
                  <Hash className="h-4 w-4" aria-hidden="true" />
                  <span>Nhập số</span>
                </Button>

                <Button
                  variant="ghost"
                  size="md"
                  disabled={!canMutateDate || isDaySkipped}
                  onClick={handleSkipDay}
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                  <span>Bỏ qua</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Entries logged on selectedDate */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Hoạt động trong ngày {selectedDate} ({dayEntries.length})
            </p>
            {dayEntries.length === 0 ? (
              <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border-subtle)] px-3 py-3 text-xs text-[var(--text-secondary)]">
                Chưa có lượt ghi nhận nào trong ngày này.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {dayEntries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold tabular-nums">
                        {entry.status === "skipped"
                          ? "Bỏ qua ngày"
                          : `+${entry.amount} ${habit.unit}`}
                      </span>
                      {entry.note && (
                        <span className="ml-2 text-xs text-[var(--text-secondary)]">
                          — {entry.note}
                        </span>
                      )}
                    </div>
                    <Badge variant="outline">
                      {SOURCE_LABELS_VI[entry.source] ?? entry.source}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Monthly Heatmap Calendar Grid */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
              <span>Lịch tháng {selectedDate.slice(0, 7)}</span>
            </CardTitle>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Nhấp vào một ngày hợp lệ để xem hoặc ghi bổ sung dữ liệu lịch sử.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mx-auto max-w-[380px]">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-[var(--text-secondary)]">
              {WEEKDAY_OPTIONS.map((w) => (
                <div key={w.value} className="py-1">
                  {w.short}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1.5">
              {Array.from({ length: leadingPad }).map((_, idx) => (
                <div key={`pad-${idx}`} aria-hidden="true" className="aspect-square" />
              ))}
              {monthCells.map((cell) => {
                const isSelected = cell.date === selectedDate;
                const disabled = cell.date > today || cell.date < habit.start_date;
                const dayNum = Number(cell.date.slice(8, 10));
                const isDone = cell.status === "completed";
                const isPartial = cell.status === "partial";
                const isSkip = cell.status === "skipped";
                const isExceeded = cell.status === "exceeded";

                return (
                  <button
                    key={cell.date}
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedDate(cell.date)}
                    title={`${cell.date}: ${cell.amount} ${habit.unit} (${cell.status})`}
                    className={cn(
                      "relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-[var(--radius-sm)] border text-xs font-semibold tabular-nums transition-all",
                      isSelected
                        ? "border-[var(--text-primary)] ring-2 ring-[var(--brand-primary)]"
                        : "border-[var(--border-subtle)]",
                      disabled && "cursor-not-allowed opacity-35",
                      isExceeded && "border-[var(--accent-coral)] text-[var(--accent-coral)]",
                      isSkip &&
                        "border-dashed bg-[var(--surface-subtle)] text-[var(--text-secondary)]",
                    )}
                    style={
                      isDone
                        ? { backgroundColor: colors.bg, color: colors.fg, borderColor: colors.bg }
                        : isPartial
                          ? { backgroundColor: colors.tint, borderColor: colors.bg }
                          : undefined
                    }
                  >
                    <span>{dayNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Manual Entry Modal */}
      <Dialog
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title={`Ghi nhận hoạt động (${selectedDate})`}
        description="Hỗ trợ nhiều lần ghi nhận trong cùng một ngày."
        footer={
          <>
            <Button variant="secondary" onClick={() => setManualOpen(false)}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleManualSubmit} isLoading={createEntry.isPending}>
              Lưu ghi nhận
            </Button>
          </>
        }
      >
        <form onSubmit={handleManualSubmit} className="space-y-4">
          {habit.tracking_type === "count" && (
            <Input
              type="number"
              step="any"
              label={`Số lượng (${habit.unit})`}
              value={manualAmount}
              onChange={(e) => setManualAmount(e.target.value)}
            />
          )}
          <Textarea
            label="Ghi chú (tùy chọn)"
            placeholder="Cảm nhận hoặc chi tiết buổi thực hiện..."
            rows={3}
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
          />
        </form>
      </Dialog>
    </div>
  );
}
