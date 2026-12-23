"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Target, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  createGoalApi,
  deleteGoalApi,
  listGoalsApi,
  updateGoalApi,
  type GoalDirection,
  type GoalItem,
  type GoalPeriod,
} from "@/features/goals/api";
import { useHabits } from "@/features/habits/hooks/useHabits";
import { HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";

type PeriodFilter = "all" | GoalPeriod;

const PERIOD_LABELS: Record<GoalPeriod, string> = {
  daily: "Hàng ngày",
  weekly: "Hàng tuần",
  monthly: "Hàng tháng",
  yearly: "Hàng năm",
};

export default function GoalsPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();
  const qc = useQueryClient();

  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GoalItem | null>(null);
  const [deleting, setDeleting] = useState<GoalItem | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [habitId, setHabitId] = useState("");
  const [period, setPeriod] = useState<GoalPeriod>("monthly");
  const [direction, setDirection] = useState<GoalDirection>("positive");
  const [targetValue, setTargetValue] = useState("20");
  const [currentValue, setCurrentValue] = useState("0");
  const [unit, setUnit] = useState("lần");
  const [color, setColor] = useState("lavender");
  const [formError, setFormError] = useState<string | null>(null);

  const goalsQuery = useQuery({
    queryKey: ["goals", periodFilter],
    queryFn: () => listGoalsApi(periodFilter === "all" ? null : periodFilter),
  });
  const habitsQuery = useHabits(false, null);

  const createGoal = useMutation({
    mutationFn: createGoalApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["goals"] }),
  });
  const updateGoal = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof updateGoalApi>[1] }) =>
      updateGoalApi(id, input),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["goals"] }),
  });
  const deleteGoal = useMutation({
    mutationFn: deleteGoalApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setHabitId("");
    setPeriod(periodFilter === "all" ? "monthly" : periodFilter);
    setDirection("positive");
    setTargetValue("20");
    setCurrentValue("0");
    setUnit("lần");
    setColor("lavender");
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (g: GoalItem) => {
    setEditing(g);
    setTitle(g.title);
    setHabitId(g.habit_id ?? "");
    setPeriod(g.period);
    setDirection(g.direction);
    setTargetValue(String(g.target_value));
    setCurrentValue(String(g.current_value));
    setUnit(g.unit);
    setColor(g.color);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericTarget = Number(targetValue);
    const numericCurrent = Number(currentValue);
    if (!title.trim()) {
      setFormError("Vui lòng nhập tên mục tiêu.");
      return;
    }
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      setFormError("Giá trị mục tiêu phải lớn hơn 0.");
      return;
    }
    setFormError(null);

    try {
      if (editing) {
        await updateGoal.mutateAsync({
          id: editing.id,
          input: {
            title: title.trim(),
            period,
            direction,
            target_value: numericTarget,
            current_value: editing.habit_id ? undefined : Math.max(0, numericCurrent || 0),
            unit: unit.trim() || "lần",
            color,
          },
        });
        toast({ title: "Đã cập nhật mục tiêu", variant: "success" });
      } else {
        await createGoal.mutateAsync({
          title: title.trim(),
          habit_id: habitId || null,
          period,
          direction,
          target_value: numericTarget,
          current_value: habitId ? 0 : Math.max(0, numericCurrent || 0),
          unit: unit.trim() || "lần",
          color,
        });
        toast({ title: `Đã tạo mục tiêu "${title.trim()}"`, variant: "success" });
      }
      setModalOpen(false);
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu mục tiêu",
        variant: "error",
      });
    }
  };

  const handleIncrementStandalone = async (goal: GoalItem) => {
    try {
      await updateGoal.mutateAsync({
        id: goal.id,
        input: { current_value: goal.current_value + 1 },
      });
      toast({ title: `Đã cập nhật +1 ${goal.unit} cho "${goal.title}"`, variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật tiến độ",
        variant: "error",
      });
    }
  };

  const goals = goalsQuery.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<PeriodFilter>
          ariaLabel="Lọc mục tiêu theo kỳ"
          value={periodFilter}
          onChange={setPeriodFilter}
          options={[
            { value: "all", label: "Tất cả" },
            { value: "daily", label: "Ngày" },
            { value: "weekly", label: "Tuần" },
            { value: "monthly", label: "Tháng" },
            { value: "yearly", label: "Năm" },
          ]}
        />

        <Button variant="brand" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tạo mục tiêu</span>
        </Button>
      </div>

      {goalsQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
      ) : goalsQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách mục tiêu."
          onRetry={() => goalsQuery.refetch()}
        />
      ) : goals.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" aria-hidden="true" />}
          title="Chưa có mục tiêu nào"
          description="Thiết lập mục tiêu theo ngày, tuần, tháng hoặc năm và tự động theo dõi tiến độ từ thói quen của bạn."
          actionLabel="Tạo mục tiêu đầu tiên"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {goals.map((goal) => {
            const colors = resolveHabitColors(goal.color, isDark);
            const pct = Math.min(100, Math.round(goal.progress_ratio * 100));
            return (
              <Card key={goal.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: colors.bg }}
                      />
                      <CardTitle className="truncate">{goal.title}</CardTitle>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Badge variant="outline">{PERIOD_LABELS[goal.period]}</Badge>
                      {goal.habit_name && <Badge variant="neutral">Liên kết: {goal.habit_name}</Badge>}
                      <Badge
                        variant={
                          goal.status === "achieved"
                            ? "success"
                            : goal.status === "exceeded"
                              ? "danger"
                              : "neutral"
                        }
                      >
                        {goal.status === "achieved"
                          ? "Đã đạt"
                          : goal.status === "exceeded"
                            ? "Vượt giới hạn"
                            : "Đang thực hiện"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {!goal.habit_id && (
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`Tăng tiến độ ${goal.title}`}
                        onClick={() => handleIncrementStandalone(goal)}
                      >
                        +1
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Chỉnh sửa mục tiêu ${goal.title}`}
                      onClick={() => openEdit(goal)}
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Xóa mục tiêu ${goal.title}`}
                      onClick={() => setDeleting(goal)}
                      className="text-[var(--accent-coral)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2.5 pt-2">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold tabular-nums">
                      {goal.current_value} / {goal.target_value} {goal.unit}
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          goal.status === "exceeded" ? "var(--accent-coral)" : colors.bg,
                      }}
                    />
                  </div>
                  <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                    Kỳ hiện tại: {goal.period_start} → {goal.period_end}
                    {goal.remaining_value > 0
                      ? ` · Còn lại ${goal.remaining_value} ${goal.unit}`
                      : ""}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Chỉnh sửa mục tiêu" : "Tạo mục tiêu mới"}
        description="Gắn mục tiêu với thói quen để tự động tính tiến độ hoặc theo dõi mục tiêu độc lập."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={createGoal.isPending || updateGoal.isPending}
            >
              {editing ? "Lưu thay đổi" : "Tạo mục tiêu"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <p role="alert" className="text-xs text-[var(--accent-coral)]">
              {formError}
            </p>
          )}
          <Input
            label="Tên mục tiêu"
            placeholder="Ví dụ: Đọc 12 cuốn sách năm nay, Chạy 50km tháng này..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {!editing && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="goal-habit-link" className="text-sm font-medium">
                Liên kết thói quen (tùy chọn)
              </label>
              <select
                id="goal-habit-link"
                value={habitId}
                onChange={(e) => {
                  const chosen = (habitsQuery.data ?? []).find((h) => h.id === e.target.value);
                  setHabitId(e.target.value);
                  if (chosen) {
                    setUnit(chosen.unit);
                    setColor(chosen.color);
                  }
                }}
                className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
              >
                <option value="">Mục tiêu độc lập (tự cập nhật tiến độ)</option>
                {(habitsQuery.data ?? []).map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.unit})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="goal-period-select" className="text-sm font-medium">
                Chu kỳ mục tiêu
              </label>
              <select
                id="goal-period-select"
                value={period}
                onChange={(e) => setPeriod(e.target.value as GoalPeriod)}
                className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
              >
                {(Object.keys(PERIOD_LABELS) as GoalPeriod[]).map((p) => (
                  <option key={p} value={p}>
                    {PERIOD_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="goal-dir-select" className="text-sm font-medium">
                Hướng mục tiêu
              </label>
              <select
                id="goal-dir-select"
                value={direction}
                onChange={(e) => setDirection(e.target.value as GoalDirection)}
                className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm"
              >
                <option value="positive">Đạt tối thiểu (≥)</option>
                <option value="reduce">Giới hạn tối đa (≤)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              type="number"
              step="any"
              label="Mục tiêu"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
            />
            <Input label="Đơn vị" value={unit} onChange={(e) => setUnit(e.target.value)} />
            {!habitId && (
              <Input
                type="number"
                step="any"
                label="Đã đạt"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
              />
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {HABIT_SWATCHES.slice(0, 12).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Chọn màu ${s.label}`}
                onClick={() => setColor(s.id)}
                className={cn(
                  "h-7 w-7 rounded-full border-2",
                  color === s.id ? "scale-110 border-[var(--text-primary)]" : "border-transparent",
                )}
                style={{ backgroundColor: isDark ? s.darkBg : s.lightBg }}
              />
            ))}
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteGoal.mutateAsync(deleting.id);
          toast({ title: `Đã xóa mục tiêu "${deleting.title}"`, variant: "info" });
          setDeleting(null);
        }}
        title={`Xóa mục tiêu "${deleting?.title ?? ""}"?`}
        description="Mục tiêu này sẽ bị xóa vĩnh viễn."
        confirmLabel="Xóa mục tiêu"
        destructive
        isLoading={deleteGoal.isPending}
      />
    </div>
  );
}
