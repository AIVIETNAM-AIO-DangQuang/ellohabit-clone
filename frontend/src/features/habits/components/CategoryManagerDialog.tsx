"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { HABIT_SWATCHES } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";
import { useCreateCategory, useDeleteCategory } from "../hooks/useHabits";
import type { HabitCategory } from "../types";
import { HabitIcon } from "./HabitIcon";

interface CategoryManagerDialogProps {
  open: boolean;
  onClose: () => void;
  categories: HabitCategory[];
}

export function CategoryManagerDialog({
  open,
  onClose,
  categories,
}: CategoryManagerDialogProps) {
  const { toast } = useToast();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const [name, setName] = useState("");
  const [color, setColor] = useState("lavender");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      toast({ title: "Vui lòng nhập tên danh mục", variant: "warning" });
      return;
    }
    try {
      await createCategory.mutateAsync({ name: cleaned, icon: "sparkles", color });
      setName("");
      toast({ title: `Đã thêm danh mục "${cleaned}"`, variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể tạo danh mục",
        variant: "error",
      });
    }
  };

  const handleDelete = async (cat: HabitCategory) => {
    try {
      await deleteCategory.mutateAsync(cat.id);
      toast({ title: `Đã xóa danh mục "${cat.name}"`, variant: "info" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa danh mục",
        variant: "error",
      });
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Quản lý danh mục thói quen"
      description="Phân nhóm thói quen theo lĩnh vực. Xóa danh mục không làm mất các thói quen hiện có."
    >
      <form onSubmit={handleCreate} className="space-y-3">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Tên danh mục mới"
              placeholder="Ví dụ: Tài chính, Sáng tạo..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" isLoading={createCategory.isPending}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Thêm</span>
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {HABIT_SWATCHES.slice(0, 12).map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              aria-label={`Màu danh mục ${swatch.label}`}
              onClick={() => setColor(swatch.id)}
              className={cn(
                "h-6 w-6 rounded-full border-2",
                color === swatch.id ? "border-[var(--text-primary)] scale-110" : "border-transparent",
              )}
              style={{ backgroundColor: swatch.lightBg }}
            />
          ))}
        </div>
      </form>

      <div className="mt-5 space-y-2">
        <p className="text-xs font-medium text-[var(--text-secondary)]">
          Danh mục hiện tại ({categories.length})
        </p>
        <ul className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <HabitIcon name={cat.icon} className="h-4 w-4 text-[var(--text-secondary)]" />
                <span className="font-medium text-[var(--text-primary)]">{cat.name}</span>
                {cat.is_system && <Badge variant="outline">Mặc định</Badge>}
              </div>
              <button
                type="button"
                aria-label={`Xóa danh mục ${cat.name}`}
                onClick={() => handleDelete(cat)}
                className="rounded p-1.5 text-[var(--accent-coral)] transition-colors hover:bg-[var(--surface-subtle)]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
