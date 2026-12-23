"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bell, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getTodayLocalDate } from "@/lib/date-tz";
import { HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import {
  FREQUENCY_TYPE_LABELS,
  GOAL_PERIOD_LABELS,
  HABIT_ICON_OPTIONS,
  HABIT_PRESETS,
  WEEKDAY_OPTIONS,
  type HabitPreset,
} from "../constants/presets";
import {
  useAddReminder,
  useCreateHabit,
  useDeleteReminder,
  useUpdateHabit,
  useUpdateReminder,
} from "../hooks/useHabits";
import { habitFormSchema, type HabitFormValues } from "../schemas";
import type {
  FrequencyType,
  GoalDirection,
  GoalPeriod,
  Habit,
  HabitCategory,
  HabitReminderCreateInput,
  TrackingType,
} from "../types";
import { HabitIcon } from "./HabitIcon";

interface HabitFormDialogProps {
  open: boolean;
  onClose: () => void;
  categories: HabitCategory[];
  habit?: Habit | null;
  onSuccess?: (saved: Habit) => void;
}

export function HabitFormDialog({
  open,
  onClose,
  categories,
  habit,
  onSuccess,
}: HabitFormDialogProps) {
  const isEdit = Boolean(habit);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const createHabit = useCreateHabit();
  const updateHabit = useUpdateHabit(habit?.id ?? "");
  const addReminder = useAddReminder(habit?.id ?? "");
  const updateReminder = useUpdateReminder(habit?.id ?? "");
  const deleteReminder = useDeleteReminder(habit?.id ?? "");

  const [activeStep, setActiveStep] = useState<"basics" | "schedule">("basics");
  const [draftReminders, setDraftReminders] = useState<HabitReminderCreateInput[]>([]);
  const [newRemTime, setNewRemTime] = useState("08:00");
  const [newRemDays, setNewRemDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema) as unknown as Resolver<HabitFormValues>,
    defaultValues: {
      name: "",
      description: "",
      category_id: null,
      icon: "check",
      color: "lavender",
      tracking_type: "binary",
      goal_direction: "positive",
      target_value: 1,
      unit: "lần",
      increment_step: 1,
      goal_period: "daily",
      frequency_type: "every_day",
      schedule_weekdays: [0, 2, 4],
      schedule_days_per_week: 3,
      custom_interval_days: 2,
      start_date: getTodayLocalDate(),
    },
  });

  useEffect(() => {
    if (!open) return;
    setActiveStep("basics");
    if (habit) {
      reset({
        name: habit.name,
        description: habit.description ?? "",
        category_id: habit.category_id,
        icon: habit.icon,
        color: habit.color,
        tracking_type: habit.tracking_type,
        goal_direction: habit.goal_direction,
        target_value: habit.target_value,
        unit: habit.unit,
        increment_step: habit.increment_step,
        goal_period: habit.goal_period,
        frequency_type: habit.frequency_type,
        schedule_weekdays: habit.schedule_weekdays ?? [0, 2, 4],
        schedule_days_per_week: habit.schedule_days_per_week ?? 3,
        custom_interval_days: habit.custom_interval_days ?? 2,
        start_date: habit.start_date,
      });
      setDraftReminders([]);
    } else {
      reset({
        name: "",
        description: "",
        category_id: categories[0]?.id ?? null,
        icon: "check",
        color: "lavender",
        tracking_type: "binary",
        goal_direction: "positive",
        target_value: 1,
        unit: "lần",
        increment_step: 1,
        goal_period: "daily",
        frequency_type: "every_day",
        schedule_weekdays: [0, 2, 4],
        schedule_days_per_week: 3,
        custom_interval_days: 2,
        start_date: getTodayLocalDate(),
      });
      setDraftReminders([]);
    }
  }, [open, habit, categories, reset]);

  const selectedColor = watch("color");
  const selectedIcon = watch("icon");
  const trackingType = watch("tracking_type");
  const goalDirection = watch("goal_direction");
  const goalPeriod = watch("goal_period");
  const frequencyType = watch("frequency_type");
  const scheduleWeekdays = watch("schedule_weekdays") ?? [];

  const headerColors = resolveHabitColors(selectedColor, isDark);

  const applyPreset = (preset: HabitPreset) => {
    setValue("name", preset.name, { shouldValidate: true });
    setValue("icon", preset.icon);
    setValue("color", preset.color);
    setValue("tracking_type", preset.tracking_type);
    setValue("goal_direction", preset.goal_direction);
    setValue("target_value", preset.target_value);
    setValue("unit", preset.unit);
    setValue("increment_step", preset.increment_step);
    setValue("goal_period", preset.goal_period);
    setValue("frequency_type", preset.frequency_type);
  };

  const toggleScheduleWeekday = (day: number) => {
    const next = scheduleWeekdays.includes(day)
      ? scheduleWeekdays.filter((d) => d !== day)
      : [...scheduleWeekdays, day].sort((a, b) => a - b);
    setValue("schedule_weekdays", next, { shouldValidate: true });
  };

  const toggleNewRemDay = (day: number) => {
    setNewRemDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  const handleAddReminder = async () => {
    if (newRemDays.length === 0) {
      toast({ title: "Chọn ít nhất 1 ngày cho lời nhắc", variant: "warning" });
      return;
    }
    const payload: HabitReminderCreateInput = {
      reminder_time: newRemTime.length === 5 ? `${newRemTime}:00` : newRemTime,
      weekdays: [...newRemDays],
      enabled: true,
    };

    if (isEdit && habit) {
      try {
        await addReminder.mutateAsync(payload);
        toast({ title: "Đã thêm lời nhắc", variant: "success" });
      } catch (err) {
        toast({
          title: err instanceof ApiRequestError ? err.message : "Không thể thêm lời nhắc",
          variant: "error",
        });
      }
    } else {
      setDraftReminders((prev) => [...prev, payload]);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (isEdit && habit) {
        const saved = await updateHabit.mutateAsync({
          name: values.name,
          description: values.description || null,
          category_id: values.category_id || null,
          icon: values.icon,
          color: values.color,
          goal_direction: values.goal_direction,
          target_value: values.tracking_type === "count" ? values.target_value : 1,
          unit: values.unit,
          increment_step: values.tracking_type === "count" ? values.increment_step : 1,
          goal_period: values.goal_period,
          frequency_type: values.frequency_type,
          schedule_weekdays:
            values.frequency_type === "specific_weekdays" ? values.schedule_weekdays ?? [] : null,
          schedule_days_per_week:
            values.frequency_type === "days_per_week" ? values.schedule_days_per_week ?? 3 : null,
          custom_interval_days:
            values.frequency_type === "custom_interval" ? values.custom_interval_days ?? 2 : null,
          start_date: values.start_date,
        });
        toast({ title: "Đã cập nhật thói quen", variant: "success" });
        onSuccess?.(saved);
        onClose();
      } else {
        const saved = await createHabit.mutateAsync({
          name: values.name,
          description: values.description || null,
          category_id: values.category_id || null,
          icon: values.icon,
          color: values.color,
          tracking_type: values.tracking_type,
          goal_direction: values.goal_direction,
          target_value: values.tracking_type === "count" ? values.target_value : 1,
          unit: values.unit,
          increment_step: values.tracking_type === "count" ? values.increment_step : 1,
          goal_period: values.goal_period,
          frequency_type: values.frequency_type,
          schedule_weekdays:
            values.frequency_type === "specific_weekdays" ? values.schedule_weekdays ?? [] : null,
          schedule_days_per_week:
            values.frequency_type === "days_per_week" ? values.schedule_days_per_week ?? 3 : null,
          custom_interval_days:
            values.frequency_type === "custom_interval" ? values.custom_interval_days ?? 2 : null,
          start_date: values.start_date,
          reminders: draftReminders,
        });
        toast({ title: `Đã tạo thói quen "${saved.name}"`, variant: "success" });
        onSuccess?.(saved);
        onClose();
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu thói quen",
        variant: "error",
      });
    }
  });

  const isSaving = createHabit.isPending || updateHabit.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? "Chỉnh sửa thói quen" : "Tạo thói quen mới"}
      description={
        isEdit
          ? "Cập nhật mục tiêu, lịch trình, màu sắc và lời nhắc."
          : "Thiết lập mục tiêu rõ ràng để duy trì chuỗi bền vững."
      }
      headerBg={headerColors.bg}
      headerFg={headerColors.fg}
      className="max-w-[540px]"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {activeStep === "schedule" ? (
              <Button variant="ghost" size="sm" onClick={() => setActiveStep("basics")}>
                ← Cơ bản
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setActiveStep("schedule")}>
                Lịch trình &amp; Nhắc →
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isSaving}>
              Hủy
            </Button>
            <Button variant="primary" onClick={onSubmit} isLoading={isSaving}>
              {isEdit ? "Lưu thay đổi" : "Tạo thói quen"}
            </Button>
          </div>
        </div>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {/* Compact 2-step segmented switcher */}
        <div
          role="tablist"
          aria-label="Các bước cấu hình thói quen"
          className="grid grid-cols-2 gap-1 rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeStep === "basics"}
            onClick={() => setActiveStep("basics")}
            className={cn(
              "h-8 cursor-pointer rounded-[calc(var(--radius-sm)-2px)] text-xs font-semibold transition-all",
              activeStep === "basics"
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            1. Cơ bản &amp; Mục tiêu
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeStep === "schedule"}
            onClick={() => setActiveStep("schedule")}
            className={cn(
              "h-8 cursor-pointer rounded-[calc(var(--radius-sm)-2px)] text-xs font-semibold transition-all",
              activeStep === "schedule"
                ? "bg-[var(--surface-card)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
            )}
          >
            2. Lịch trình &amp; Lời nhắc
          </button>
        </div>

        {/* STEP 1: Basics, Color, Tracking & Goal */}
        <div className={cn("space-y-4", activeStep !== "basics" && "hidden")}>
        {/* Presets on Create */}
        {!isEdit && (
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">Gợi ý nhanh</p>
            <div className="flex flex-wrap gap-1.5">
              {HABIT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--brand-primary)]"
                >
                  <HabitIcon name={preset.icon} className="h-3.5 w-3.5" />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Name & Description */}
        <Input
          label="Tên thói quen"
          placeholder="Ví dụ: Uống 8 ly nước, Đọc 20 trang sách..."
          error={errors.name?.message}
          {...register("name")}
        />

        <Textarea
          label="Mô tả (tùy chọn)"
          placeholder="Lý do hoặc ghi chú giúp bạn duy trì thói quen này"
          rows={2}
          error={errors.description?.message}
          {...register("description")}
        />

        {/* Category & Start Date */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            id="habit-category-select"
            label="Danh mục"
            value={watch("category_id") ?? ""}
            onChange={(e) => setValue("category_id", e.target.value || null)}
          >
            <option value="">Không phân loại</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>

          <Input
            type="date"
            label="Ngày bắt đầu"
            error={errors.start_date?.message}
            {...register("start_date")}
          />
        </div>

        {/* Icon Picker */}
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--text-primary)]">Biểu tượng</p>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {HABIT_ICON_OPTIONS.map((opt) => {
              const active = selectedIcon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
                  aria-label={`Chọn biểu tượng ${opt.label}`}
                  aria-pressed={active}
                  onClick={() => setValue("icon", opt.id)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border transition-colors",
                    active
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)] hover:border-[var(--border-strong)]",
                  )}
                >
                  <HabitIcon name={opt.id} className="h-4 w-4" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Adaptive 24-Swatch Color Picker */}
        <div>
          <p className="mb-2 text-sm font-medium text-[var(--text-primary)]">Màu sắc chủ đạo</p>
          <div className="grid grid-cols-8 gap-2 sm:grid-cols-12">
            {HABIT_SWATCHES.map((swatch) => {
              const active = selectedColor === swatch.id;
              const bg = isDark ? swatch.darkBg : swatch.lightBg;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  title={swatch.label}
                  aria-label={`Chọn màu ${swatch.label}`}
                  aria-pressed={active}
                  onClick={() => setValue("color", swatch.id)}
                  className={cn(
                    "h-7 w-7 rounded-full border-2 transition-transform",
                    active
                      ? "scale-110 border-[var(--text-primary)] ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--surface-card)]"
                      : "border-transparent hover:scale-105",
                  )}
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        </div>

        {/* Tracking Type & Goal Direction */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-sm font-medium text-[var(--text-primary)]">Loại theo dõi</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: "binary", label: "Hoàn thành (1 lần)" },
                  { value: "count", label: "Định lượng (Số)" },
                ] as { value: TrackingType; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isEdit}
                  onClick={() => {
                    setValue("tracking_type", opt.value);
                    if (opt.value === "binary") {
                      setValue("target_value", 1);
                      setValue("increment_step", 1);
                      setValue("unit", "lần");
                    }
                  }}
                  className={cn(
                    "min-h-[40px] rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors",
                    trackingType === opt.value
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)]",
                    isEdit && "cursor-not-allowed opacity-60",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {isEdit && (
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Không thể đổi loại theo dõi để bảo toàn lịch sử.
              </p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-sm font-medium text-[var(--text-primary)]">Hướng mục tiêu</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: "positive", label: "Xây dựng (≥)" },
                  { value: "reduce", label: "Giới hạn (≤)" },
                ] as { value: GoalDirection; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue("goal_direction", opt.value)}
                  className={cn(
                    "min-h-[40px] rounded-[var(--radius-sm)] border px-2.5 text-xs font-medium transition-colors",
                    goalDirection === opt.value
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                      : "border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)]",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Numeric Goal Fields */}
        {trackingType === "count" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Input
              type="number"
              step="any"
              label="Mục tiêu"
              error={errors.target_value?.message}
              {...register("target_value")}
            />
            <Input
              label="Đơn vị"
              placeholder="ly, trang, phút..."
              error={errors.unit?.message}
              {...register("unit")}
            />
            <Input
              type="number"
              step="any"
              label="Bước tăng (+)"
              error={errors.increment_step?.message}
              {...register("increment_step")}
            />
          </div>
        )}

        {/* End Step 1 / Begin Step 2: Schedule, Icons & Reminders */}
        </div>

        <div className={cn("space-y-4", activeStep !== "schedule" && "hidden")}>
        {/* Goal Period & Frequency */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            id="habit-goal-period"
            label="Chu kỳ mục tiêu"
            value={goalPeriod}
            onChange={(e) => setValue("goal_period", e.target.value as GoalPeriod)}
          >
            {(Object.keys(GOAL_PERIOD_LABELS) as GoalPeriod[]).map((p) => (
              <option key={p} value={p}>
                {GOAL_PERIOD_LABELS[p]}
              </option>
            ))}
          </Select>

          <Select
            id="habit-frequency-type"
            label="Tần suất thực hiện"
            value={frequencyType}
            onChange={(e) => setValue("frequency_type", e.target.value as FrequencyType)}
          >
            {(Object.keys(FREQUENCY_TYPE_LABELS) as FrequencyType[]).map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_TYPE_LABELS[f]}
              </option>
            ))}
          </Select>
        </div>

        {/* Conditional Schedule Detail Controls */}
        {frequencyType === "specific_weekdays" && (
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--text-secondary)]">
              Chọn các thứ trong tuần
            </p>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAY_OPTIONS.map((w) => {
                const selected = scheduleWeekdays.includes(w.value);
                return (
                  <button
                    key={w.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleScheduleWeekday(w.value)}
                    className={cn(
                      "flex h-9 w-10 items-center justify-center rounded-[var(--radius-sm)] border text-xs font-semibold transition-colors",
                      selected
                        ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)]",
                    )}
                  >
                    {w.short}
                  </button>
                );
              })}
            </div>
            {errors.schedule_weekdays?.message && (
              <p className="mt-1 text-xs text-[var(--accent-coral)]">
                {errors.schedule_weekdays.message}
              </p>
            )}
          </div>
        )}

        {frequencyType === "days_per_week" && (
          <Input
            type="number"
            min={1}
            max={7}
            label="Số ngày mục tiêu mỗi tuần (1–7)"
            error={errors.schedule_days_per_week?.message}
            {...register("schedule_days_per_week")}
          />
        )}

        {frequencyType === "custom_interval" && (
          <Input
            type="number"
            min={2}
            max={365}
            label="Lặp lại sau mỗi N ngày (2–365)"
            error={errors.custom_interval_days?.message}
            {...register("custom_interval_days")}
          />
        )}

        {/* Reminders Section */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 p-3.5">
          <div className="mb-2.5 flex items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
            <span className="text-sm font-medium text-[var(--text-primary)]">
              Lời nhắc (Reminders)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="time"
              aria-label="Giờ nhắc nhở"
              value={newRemTime}
              onChange={(e) => setNewRemTime(e.target.value)}
              className="h-9 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-2.5 text-sm text-[var(--text-primary)]"
            />
            <div className="flex flex-wrap gap-1">
              {WEEKDAY_OPTIONS.map((w) => {
                const active = newRemDays.includes(w.value);
                return (
                  <button
                    key={w.value}
                    type="button"
                    onClick={() => toggleNewRemDay(w.value)}
                    className={cn(
                      "h-8 w-8 rounded-[var(--radius-xs)] text-[11px] font-semibold transition-colors",
                      active
                        ? "bg-[var(--brand-ink-dark)] text-white"
                        : "bg-[var(--surface-card)] text-[var(--text-secondary)]",
                    )}
                  >
                    {w.short}
                  </button>
                );
              })}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddReminder}
              isLoading={addReminder.isPending}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thêm</span>
            </Button>
          </div>

          {/* Existing reminders (Edit mode) */}
          {isEdit && habit && habit.reminders.length > 0 && (
            <ul className="mt-3 space-y-2">
              {habit.reminders.map((rem) => (
                <li
                  key={rem.id}
                  className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                      {rem.reminder_time.slice(0, 5)}
                    </span>
                    <span className="ml-2 text-[var(--text-secondary)]">
                      {rem.weekdays
                        .map((d) => WEEKDAY_OPTIONS.find((w) => w.value === d)?.short)
                        .join(", ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={rem.enabled}
                      onCheckedChange={(checked) =>
                        updateReminder.mutate({
                          reminderId: rem.id,
                          input: { enabled: checked },
                        })
                      }
                      ariaLabel={`Bật/tắt lời nhắc ${rem.reminder_time.slice(0, 5)}`}
                    />
                    <button
                      type="button"
                      aria-label="Xóa lời nhắc"
                      onClick={() => deleteReminder.mutate(rem.id)}
                      className="rounded p-1 text-[var(--accent-coral)] hover:bg-[var(--surface-subtle)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Draft reminders (Create mode) */}
          {!isEdit && draftReminders.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {draftReminders.map((rem, idx) => (
                <li
                  key={`${rem.reminder_time}-${idx}`}
                  className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-1.5 text-xs"
                >
                  <span>
                    <strong className="tabular-nums">{rem.reminder_time.slice(0, 5)}</strong> —{" "}
                    {rem.weekdays
                      .map((d) => WEEKDAY_OPTIONS.find((w) => w.value === d)?.short)
                      .join(", ")}
                  </span>
                  <button
                    type="button"
                    aria-label="Xóa lời nhắc nháp"
                    onClick={() =>
                      setDraftReminders((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded p-1 text-[var(--accent-coral)] hover:bg-[var(--surface-subtle)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        </div>
      </form>
    </Dialog>
  );
}
