"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pause, Play, RotateCcw, Save, Timer as TimerIcon, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { habitKeys, useHabits } from "@/features/habits/hooks/useHabits";
import {
  createTimerSessionApi,
  deleteTimerSessionApi,
  listTimerSessionsApi,
  type TimerMode,
} from "@/features/timer/api";
import { resolveHabitColors } from "@/lib/habit-colors";
import { ApiRequestError } from "@/types/api";

const COUNTDOWN_PRESETS = [5, 15, 25, 45, 60] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function TimerPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();
  const qc = useQueryClient();

  const [mode, setMode] = useState<TimerMode>("countdown");
  const [countdownMinutes, setCountdownMinutes] = useState(25);
  const [focusHabitId, setFocusHabitId] = useState("");
  const [logToHabit, setLogToHabit] = useState(true);
  const [note, setNote] = useState("");

  // Drift-resistant timer state
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const anchorMsRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);

  const habitsQuery = useHabits(false, null);
  const sessionsQuery = useQuery({
    queryKey: ["timer", "sessions"],
    queryFn: () => listTimerSessionsApi(30),
  });

  const saveSession = useMutation({
    mutationFn: createTimerSessionApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["timer"] });
      void qc.invalidateQueries({ queryKey: habitKeys.all });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
  const deleteSession = useMutation({
    mutationFn: deleteTimerSessionApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["timer"] }),
  });

  const targetSec = countdownMinutes * 60;
  const elapsedSec = Math.floor(elapsedMs / 1000);
  const remainingSec = Math.max(0, targetSec - elapsedSec);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      if (anchorMsRef.current === null) return;
      const nowElapsed = accumulatedMsRef.current + (Date.now() - anchorMsRef.current);
      if (mode === "countdown" && nowElapsed >= targetSec * 1000) {
        accumulatedMsRef.current = targetSec * 1000;
        anchorMsRef.current = null;
        setElapsedMs(targetSec * 1000);
        setIsRunning(false);
      } else {
        setElapsedMs(nowElapsed);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [isRunning, mode, targetSec]);

  const handleStartOrResume = () => {
    anchorMsRef.current = Date.now();
    setIsRunning(true);
  };

  const handlePause = () => {
    if (anchorMsRef.current !== null) {
      accumulatedMsRef.current += Date.now() - anchorMsRef.current;
      anchorMsRef.current = null;
      setElapsedMs(accumulatedMsRef.current);
    }
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    anchorMsRef.current = null;
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
  };

  const handleSaveSession = async () => {
    const finalSec = Math.max(
      elapsedSec,
      anchorMsRef.current !== null
        ? Math.floor((accumulatedMsRef.current + (Date.now() - anchorMsRef.current)) / 1000)
        : elapsedSec,
    );
    if (finalSec < 1) {
      toast({ title: "Hãy chạy bộ đếm tối thiểu 1 giây trước khi lưu", variant: "warning" });
      return;
    }
    try {
      const saved = await saveSession.mutateAsync({
        mode,
        elapsed_sec: finalSec,
        target_duration_sec: mode === "countdown" ? targetSec : null,
        focus_habit_id: focusHabitId || null,
        log_to_habit: logToHabit,
        note: note.trim() || null,
      });
      handleReset();
      setNote("");
      toast({
        title: `Đã lưu phiên ${formatClock(saved.elapsed_sec)}`,
        description: saved.logged_amount
          ? `Đã tự động cộng +${saved.logged_amount} vào thói quen "${saved.habit_name_snapshot}".`
          : undefined,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu phiên đếm giờ",
        variant: "error",
      });
    }
  };

  const selectedHabit = (habitsQuery.data ?? []).find((h) => h.id === focusHabitId);
  const headerColors = selectedHabit ? resolveHabitColors(selectedHabit.color, isDark) : null;
  const countdownRatio =
    mode === "countdown" && targetSec > 0 ? Math.min(1, elapsedSec / targetSec) : 0;

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <div
          className="border-b border-[var(--border-subtle)] px-5 py-4"
          style={
            headerColors
              ? { backgroundColor: headerColors.bg, color: headerColors.fg }
              : undefined
          }
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <TimerIcon className="h-5 w-5" aria-hidden="true" />
              <h1 className="text-lg font-bold">
                {selectedHabit ? `Tập trung: ${selectedHabit.name}` : "Bộ đếm thời gian tập trung"}
              </h1>
            </div>
            <SegmentedControl<TimerMode>
              ariaLabel="Chế độ bộ đếm thời gian"
              value={mode}
              onChange={(m) => {
                handleReset();
                setMode(m);
              }}
              options={[
                { value: "countdown", label: "Đếm ngược" },
                { value: "stopwatch", label: "Bấm giờ" },
              ]}
            />
          </div>
        </div>

        <CardContent className="space-y-5 p-6">
          {/* Clock Display */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative flex h-48 w-48 items-center justify-center rounded-full border-4 border-[var(--border-subtle)] bg-[var(--surface-subtle)]/30">
              {mode === "countdown" && (
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                  <circle
                    cx="50"
                    cy="50"
                    r="46"
                    fill="none"
                    stroke="var(--brand-primary)"
                    strokeWidth="4"
                    strokeDasharray={289}
                    strokeDashoffset={289 * (1 - countdownRatio)}
                  />
                </svg>
              )}
              <span
                data-testid="timer-display"
                className="text-4xl font-bold tabular-nums text-[var(--text-primary)]"
              >
                {mode === "countdown" ? formatClock(remainingSec) : formatClock(elapsedSec)}
              </span>
            </div>

            {mode === "countdown" && !isRunning && elapsedMs === 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {COUNTDOWN_PRESETS.map((m) => (
                  <Button
                    key={m}
                    variant={countdownMinutes === m ? "brand" : "outline"}
                    size="sm"
                    onClick={() => setCountdownMinutes(m)}
                  >
                    {m} phút
                  </Button>
                ))}
              </div>
            )}

            {/* Controls: Start / Pause / Resume / Reset / Save */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {!isRunning ? (
                <Button variant="brand" size="lg" onClick={handleStartOrResume}>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{elapsedMs > 0 ? "Tiếp tục" : "Bắt đầu"}</span>
                </Button>
              ) : (
                <Button variant="primary" size="lg" onClick={handlePause}>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Tạm dừng</span>
                </Button>
              )}

              <Button
                variant="outline"
                size="lg"
                disabled={elapsedMs === 0 && !isRunning}
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Đặt lại</span>
              </Button>

              <Button
                variant="secondary"
                size="lg"
                disabled={elapsedSec < 1}
                isLoading={saveSession.isPending}
                onClick={handleSaveSession}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Lưu phiên</span>
              </Button>
            </div>
          </div>

          {/* Link to Habit & Note */}
          <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="timer-habit-select" className="text-sm font-medium">
                Liên kết thói quen
              </label>
              <select
                id="timer-habit-select"
                value={focusHabitId}
                onChange={(e) => setFocusHabitId(e.target.value)}
                className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
              >
                <option value="">Không liên kết thói quen</option>
                {(habitsQuery.data ?? []).map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.unit})
                  </option>
                ))}
              </select>
              {focusHabitId && (
                <label className="mt-1 inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={logToHabit}
                    onChange={(e) => setLogToHabit(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Tự động cộng vào tiến độ thói quen khi lưu</span>
                </label>
              )}
            </div>

            <Input
              label="Ghi chú phiên (tùy chọn)"
              placeholder="Bạn đã hoàn thành nội dung gì?"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Completed Sessions History */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử các phiên đã lưu ({(sessionsQuery.data ?? []).length})</CardTitle>
        </CardHeader>
        <CardContent>
          {(sessionsQuery.data ?? []).length === 0 ? (
            <p className="text-sm text-[var(--text-secondary)]">
              Chưa có phiên đếm giờ nào được lưu. Bấm &quot;Bắt đầu&quot; để tạo phiên đầu tiên.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {(sessionsQuery.data ?? []).map((s) => (
                <li
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold tabular-nums">{formatClock(s.elapsed_sec)}</span>
                      <Badge variant="outline">
                        {s.mode === "countdown" ? "Đếm ngược" : "Bấm giờ"}
                      </Badge>
                      {s.habit_name_snapshot && (
                        <Badge variant="neutral">{s.habit_name_snapshot}</Badge>
                      )}
                    </div>
                    {s.note && (
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{s.note}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-[var(--text-tertiary)]">
                      {new Date(s.ended_at).toLocaleString("vi-VN")}
                    </span>
                    <button
                      type="button"
                      aria-label="Xóa phiên đếm giờ"
                      onClick={() => deleteSession.mutate(s.id)}
                      className="rounded p-1 text-[var(--accent-coral)] hover:bg-[var(--surface-subtle)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
