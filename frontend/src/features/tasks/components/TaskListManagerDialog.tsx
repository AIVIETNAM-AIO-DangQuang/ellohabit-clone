"use client";

import { ListTodo, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { HABIT_SWATCHES } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { useCreateTaskList, useDeleteTaskList } from "../hooks/useTasks";
import type { TaskList } from "../types";

interface TaskListManagerDialogProps {
  open: boolean;
  onClose: () => void;
  taskLists: TaskList[];
}

export function TaskListManagerDialog({
  open,
  onClose,
  taskLists,
}: TaskListManagerDialogProps) {
  const { toast } = useToast();
  const createList = useCreateTaskList();
  const deleteList = useDeleteTaskList();

  const [name, setName] = useState("");
  const [color, setColor] = useState("indigo");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      toast({ title: "Vui lòng nhập tên danh sách", variant: "warning" });
      return;
    }
    try {
      await createList.mutateAsync({ name: cleaned, icon: "list-todo", color });
      setName("");
      toast({ title: `Đã tạo danh sách "${cleaned}"`, variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể tạo danh sách",
        variant: "error",
      });
    }
  };

  const handleDelete = async (tl: TaskList) => {
    try {
      await deleteList.mutateAsync(tl.id);
      toast({
        title: `Đã xóa danh sách "${tl.name}"`,
        description: "Các công việc thuộc danh sách này đã được chuyển về Mặc định.",
        variant: "info",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa danh sách",
        variant: "error",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Quản lý danh sách công việc"
      description="Tạo danh sách tùy chỉnh theo dự án hoặc lĩnh vực. Xóa danh sách sẽ tự động chuyển công việc về Mặc định."
    >
      <form onSubmit={handleCreate} className="space-y-3">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Tên danh sách mới"
              placeholder="Ví dụ: Công việc, Học tập, Cá nhân..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" isLoading={createList.isPending}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {HABIT_SWATCHES.slice(0, 10).map((s) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Màu danh sách ${s.label}`}
              onClick={() => setColor(s.id)}
              className={cn(
                "h-6 w-6 rounded-full border-2",
                color === s.id ? "scale-110 border-[var(--text-primary)]" : "border-transparent",
              )}
              style={{ backgroundColor: s.lightBg }}
            />
          ))}
        </div>
      </form>

      <ul className="mt-5 divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
        {taskLists.map((tl) => (
          <li
            key={tl.id}
            className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
          >
            <div className="flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
              <span className="font-medium text-[var(--text-primary)]">{tl.name}</span>
              <Badge variant="neutral">{tl.pending_count}</Badge>
              {tl.is_default && <Badge variant="outline">Mặc định</Badge>}
            </div>

            {!tl.is_default && (
              <button
                type="button"
                aria-label={`Xóa danh sách ${tl.name}`}
                onClick={() => handleDelete(tl)}
                className="rounded p-1.5 text-[var(--accent-coral)] hover:bg-[var(--surface-subtle)]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
