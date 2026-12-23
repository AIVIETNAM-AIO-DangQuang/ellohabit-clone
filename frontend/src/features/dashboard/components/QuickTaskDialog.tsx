"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError } from "@/types/api";
import { useCreateTask } from "../hooks/useDashboard";
import type { TaskListItem, TaskPriority } from "../types";

interface QuickTaskDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  taskLists: TaskListItem[];
}

const PRIORITY_OPTIONS: readonly { value: TaskPriority; label: string }[] = [
  { value: "none", label: "Không ưu tiên" },
  { value: "low", label: "Thấp" },
  { value: "medium", label: "Trung bình" },
  { value: "high", label: "Cao" },
];

export function QuickTaskDialog({
  open,
  onClose,
  defaultDate,
  taskLists,
}: QuickTaskDialogProps) {
  const { toast } = useToast();
  const createTask = useCreateTask();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(defaultDate);
  const [dueTime, setDueTime] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("none");
  const [listId, setListId] = useState<string>("");
  const [titleError, setTitleError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setDescription("");
    setDueDate(defaultDate);
    setDueTime("");
    setPriority("none");
    setListId(taskLists[0]?.id ?? "");
    setTitleError(null);
  }, [open, defaultDate, taskLists]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) {
      setTitleError("Vui lòng nhập tiêu đề nhiệm vụ.");
      return;
    }
    setTitleError(null);

    try {
      await createTask.mutateAsync({
        title: cleaned,
        description: description.trim() || null,
        task_list_id: listId || null,
        due_date: dueDate || null,
        due_time: dueTime ? `${dueTime}:00` : null,
        priority,
      });
      toast({ title: `Đã tạo nhiệm vụ "${cleaned}"`, variant: "success" });
      onClose();
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể tạo nhiệm vụ",
        variant: "error",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Tạo nhiệm vụ mới"
      description="Thêm nhanh nhiệm vụ cần hoàn thành vào bảng điều khiển."
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={createTask.isPending}>
            Hủy
          </Button>
          <Button variant="primary" onClick={handleSubmit} isLoading={createTask.isPending}>
            Tạo nhiệm vụ
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Tiêu đề nhiệm vụ"
          placeholder="Ví dụ: Hoàn thành báo cáo sprint..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={titleError ?? undefined}
          autoFocus
        />

        <Textarea
          label="Mô tả (tùy chọn)"
          placeholder="Chi tiết hoặc ghi chú cho nhiệm vụ này"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            type="date"
            label="Ngày đến hạn"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
          <Input
            type="time"
            label="Giờ (tùy chọn)"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="quick-task-priority"
              className="text-sm font-medium text-[var(--text-primary)]"
            >
              Mức độ ưu tiên
            </label>
            <select
              id="quick-task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {taskLists.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="quick-task-list"
                className="text-sm font-medium text-[var(--text-primary)]"
              >
                Danh sách
              </label>
              <select
                id="quick-task-list"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                {taskLists.map((tl) => (
                  <option key={tl.id} value={tl.id}>
                    {tl.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </form>
    </Dialog>
  );
}
