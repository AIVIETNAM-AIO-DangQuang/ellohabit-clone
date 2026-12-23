"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HABIT_SWATCHES, resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { useCreateTaskMutation, useUpdateTaskMutation } from "../hooks/useTasks";
import type {
  Task,
  TaskList,
  TaskPriority,
  TaskRecurrenceInput,
  TaskRecurrenceScope,
} from "../types";
import { RecurrencePicker } from "./RecurrencePicker";

interface TaskFormDialogProps {
  open: boolean;
  onClose: () => void;
  taskLists: TaskList[];
  task?: Task | null;
  defaultDate?: string;
  defaultTime?: string;
}

const PRIORITY_OPTIONS: readonly { value: TaskPriority; label: string }[] = [
  { value: "none", label: "Không ưu tiên" },
  { value: "low", label: "Thấp" },
  { value: "medium", label: "Trung bình" },
  { value: "high", label: "Cao" },
];

export function TaskFormDialog({
  open,
  onClose,
  taskLists,
  task,
  defaultDate = "",
  defaultTime = "",
}: TaskFormDialogProps) {
  const isEdit = Boolean(task);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();

  const createTask = useCreateTaskMutation();
  const updateTask = useUpdateTaskMutation(task?.id ?? "");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [taskListId, setTaskListId] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("none");
  const [color, setColor] = useState("indigo");
  const [dueDate, setDueDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [recurrence, setRecurrence] = useState<TaskRecurrenceInput | null>(null);
  const [keepOpen, setKeepOpen] = useState(false);
  const [scope, setScope] = useState<TaskRecurrenceScope>("this_only");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (task) {
      setTitle(task.title);
      setDescription(task.description ?? "");
      setTaskListId(task.task_list_id);
      setCategory(task.category ?? "");
      setPriority(task.priority);
      setColor(task.color);
      setDueDate(task.due_date ?? "");
      setEndDate(task.end_date ?? "");
      setDueTime(task.due_time ? task.due_time.slice(0, 5) : "");
      setEndTime(task.end_time ? task.end_time.slice(0, 5) : "");
      setRecurrence(
        task.recurrence
          ? {
              recurrence_type: task.recurrence.recurrence_type,
              interval_value: task.recurrence.interval_value,
              weekdays: task.recurrence.weekdays,
              day_of_month: task.recurrence.day_of_month,
              end_type: task.recurrence.end_type,
              end_date: task.recurrence.end_date,
              max_occurrences: task.recurrence.max_occurrences,
            }
          : null,
      );
      setScope("this_only");
    } else {
      setTitle("");
      setDescription("");
      setTaskListId(taskLists[0]?.id ?? "");
      setCategory("");
      setPriority("none");
      setColor("indigo");
      setDueDate(defaultDate);
      setEndDate("");
      setDueTime(defaultTime);
      setEndTime("");
      setRecurrence(null);
    }
  }, [open, task, taskLists, defaultDate, defaultTime]);

  const headerColors = resolveHabitColors(color, isDark);

  const validate = (): string | null => {
    if (!title.trim()) return "Vui lòng nhập tiêu đề công việc.";
    if (endDate && !dueDate) return "Vui lòng chọn ngày bắt đầu trước khi đặt ngày kết thúc.";
    if (endDate && dueDate && endDate < dueDate) return "Ngày kết thúc không được trước ngày bắt đầu.";
    if (endTime && !dueTime) return "Vui lòng chọn giờ bắt đầu trước khi đặt giờ kết thúc.";
    if (endTime && dueTime && endTime <= dueTime) return "Giờ kết thúc phải sau giờ bắt đầu.";
    if (recurrence && !dueDate) return "Công việc lặp lại bắt buộc phải có ngày đến hạn.";
    if (recurrence?.recurrence_type === "custom_weekdays" && (!recurrence.weekdays || recurrence.weekdays.length === 0)) {
      return "Vui lòng chọn ít nhất 1 thứ cho lịch lặp.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg(null);

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      task_list_id: taskListId || null,
      category: category.trim() || null,
      priority,
      color,
      due_date: dueDate || null,
      end_date: endDate || null,
      due_time: dueTime ? `${dueTime}:00` : null,
      end_time: endTime ? `${endTime}:00` : null,
      recurrence,
    };

    try {
      if (isEdit && task) {
        await updateTask.mutateAsync({ input: payload, scope });
        toast({ title: "Đã cập nhật công việc", variant: "success" });
        onClose();
      } else {
        await createTask.mutateAsync(payload);
        toast({ title: `Đã tạo công việc "${payload.title}"`, variant: "success" });
        if (keepOpen) {
          setTitle("");
          setDescription("");
        } else {
          onClose();
        }
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu công việc",
        variant: "error",
      });
    }
  };

  const isSaving = createTask.isPending || updateTask.isPending;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={isEdit ? "Chỉnh sửa công việc" : "Tạo công việc mới"}
      description={
        isEdit
          ? "Cập nhật thông tin, lịch hạn, danh mục hoặc quy tắc lặp lại."
          : "Lên kế hoạch công việc với hạn hoàn thành, sự kiện nhiều ngày hoặc lặp định kỳ."
      }
      headerBg={headerColors.bg}
      headerFg={headerColors.fg}
      className="max-w-xl"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          {!isEdit ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={keepOpen}
                onChange={(e) => setKeepOpen(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border-strong)]"
              />
              <span>Giữ mở để thêm liên tiếp</span>
            </label>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose} disabled={isSaving}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleSubmit} isLoading={isSaving}>
              {isEdit ? "Lưu thay đổi" : "Tạo công việc"}
            </Button>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-red-200 bg-red-50 px-3 py-2 text-xs text-[var(--accent-coral)] dark:border-red-900/60 dark:bg-red-950/40"
          >
            {errorMsg}
          </div>
        )}

        <Input
          label="Tiêu đề công việc"
          placeholder="Ví dụ: Hoàn thiện tài liệu kiến trúc..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />

        <Textarea
          label="Mô tả (tùy chọn)"
          rows={2}
          placeholder="Chi tiết, liên kết hoặc các bước cần làm"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* List, Category, Priority */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="task-list-select"
              className="text-sm font-medium text-[var(--text-primary)]"
            >
              Danh sách
            </label>
            <select
              id="task-list-select"
              value={taskListId}
              onChange={(e) => setTaskListId(e.target.value)}
              className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)]"
            >
              {taskLists.map((tl) => (
                <option key={tl.id} value={tl.id}>
                  {tl.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Danh mục"
            placeholder="Công việc, Cá nhân..."
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="task-priority-select"
              className="text-sm font-medium text-[var(--text-primary)]"
            >
              Ưu tiên
            </label>
            <select
              id="task-priority-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)]"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dates (Single or Multi-Day Span) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            type="date"
            label="Ngày bắt đầu / đến hạn"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <Input
            type="date"
            label="Ngày kết thúc (nếu kéo dài nhiều ngày)"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        {/* Times */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            type="time"
            label="Giờ bắt đầu"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
          />
          <Input
            type="time"
            label="Giờ kết thúc"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>

        {/* Color Swatch */}
        <div>
          <p className="mb-1.5 text-sm font-medium text-[var(--text-primary)]">Màu hiển thị</p>
          <div className="flex flex-wrap gap-2">
            {HABIT_SWATCHES.slice(0, 12).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Chọn màu ${s.label}`}
                aria-pressed={color === s.id}
                onClick={() => setColor(s.id)}
                className={cn(
                  "h-7 w-7 rounded-full border-2 transition-transform",
                  color === s.id
                    ? "scale-110 border-[var(--text-primary)]"
                    : "border-transparent hover:scale-105",
                )}
                style={{ backgroundColor: isDark ? s.darkBg : s.lightBg }}
              />
            ))}
          </div>
        </div>

        {/* Recurrence Picker */}
        <RecurrencePicker value={recurrence} onChange={setRecurrence} />

        {/* Edit Scope for Existing Recurring Task */}
        {isEdit && task?.recurrence_id && (
          <div className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 p-3 text-xs">
            <p className="mb-2 font-medium text-[var(--text-primary)]">
              Phạm vi áp dụng cho công việc lặp lại:
            </p>
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="radio"
                  name="task-edit-scope"
                  checked={scope === "this_only"}
                  onChange={() => setScope("this_only")}
                />
                <span>Chỉ công việc này</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="radio"
                  name="task-edit-scope"
                  checked={scope === "this_and_future"}
                  onChange={() => setScope("this_and_future")}
                />
                <span>Công việc này và các lần lặp tiếp theo</span>
              </label>
            </div>
          </div>
        )}
      </form>
    </Dialog>
  );
}
