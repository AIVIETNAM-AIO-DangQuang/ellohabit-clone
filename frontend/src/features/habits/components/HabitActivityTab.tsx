"use client";

import { Clock, Edit3, History, Trash2 } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { HabitCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiRequestError } from "@/types/api";
import {
  useDeleteHabitEntry,
  useHabitEntries,
  useUpdateHabitEntry,
} from "../hooks/useHabits";
import type { Habit, HabitEntry } from "../types";

interface HabitActivityTabProps {
  habit: Habit;
}

export function HabitActivityTab({ habit }: HabitActivityTabProps) {
  const { toast } = useToast();
  const [cursor, setCursor] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<HabitEntry | null>(null);
  const [editAmount, setEditAmount] = useState("");
  const [editNote, setEditNote] = useState("");
  const [deletingEntry, setDeletingEntry] = useState<HabitEntry | null>(null);

  const entriesQuery = useHabitEntries(habit.id, { cursor, limit: 20 });
  const updateEntry = useUpdateHabitEntry(habit.id);
  const deleteEntry = useDeleteHabitEntry(habit.id);

  const openEdit = (entry: HabitEntry) => {
    setEditingEntry(entry);
    setEditAmount(String(entry.amount));
    setEditNote(entry.note ?? "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    try {
      const payload: { amount?: number; note?: string | null } = {
        note: editNote.trim() || null,
      };
      if (habit.tracking_type === "count" && editingEntry.status === "logged") {
        const numeric = Number(editAmount);
        if (!Number.isFinite(numeric) || numeric <= 0) {
          toast({ title: "Số lượng phải lớn hơn 0", variant: "warning" });
          return;
        }
        payload.amount = numeric;
      }
      await updateEntry.mutateAsync({ entryId: editingEntry.id, input: payload });
      setEditingEntry(null);
      toast({
        title: "Đã cập nhật lịch sử hoạt động",
        description: "Chuỗi và thống kê đã được tính lại tự động.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật mục hoạt động",
        variant: "error",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEntry) return;
    try {
      await deleteEntry.mutateAsync(deletingEntry.id);
      setDeletingEntry(null);
      toast({
        title: "Đã xóa mục hoạt động",
        description: "Chuỗi và tỷ lệ hoàn thành đã được cập nhật.",
        variant: "info",
      });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa mục hoạt động",
        variant: "error",
      });
    }
  };

  if (entriesQuery.isLoading) {
    return (
      <div className="space-y-2.5">
        <HabitCardSkeleton />
        <HabitCardSkeleton />
        <HabitCardSkeleton />
      </div>
    );
  }

  if (entriesQuery.isError) {
    return (
      <ErrorState
        message="Không thể tải lịch sử hoạt động."
        onRetry={() => entriesQuery.refetch()}
      />
    );
  }

  const items = entriesQuery.data?.items ?? [];
  const pagination = entriesQuery.data?.pagination;

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<History className="h-6 w-6" aria-hidden="true" />}
        title="Chưa có lịch sử hoạt động"
        description="Mọi lần bạn hoàn thành, nhập số liệu hoặc bỏ qua ngày sẽ hiển thị tại đây để chỉnh sửa bất kỳ lúc nào."
      />
    );
  }

  return (
    <div className="space-y-3">
      <Card>
        <CardContent className="divide-y divide-[var(--border-subtle)] p-0">
          {items.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                    {entry.status === "skipped"
                      ? "Đã bỏ qua"
                      : `+${entry.amount} ${habit.unit}`}
                  </span>
                  <Badge variant={entry.status === "skipped" ? "warning" : "success"}>
                    {entry.entry_date}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {new Date(entry.logged_at).toLocaleTimeString("vi-VN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                {entry.note && (
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{entry.note}</p>
                )}
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Chỉnh sửa mục hoạt động ngày ${entry.entry_date}`}
                  onClick={() => openEdit(entry)}
                >
                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Xóa mục hoạt động ngày ${entry.entry_date}`}
                  onClick={() => setDeletingEntry(entry)}
                  className="text-[var(--accent-coral)]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {(cursor || pagination?.has_more) && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={!cursor}
            onClick={() => setCursor(null)}
          >
            Về trang đầu
          </Button>
          {pagination?.has_more && pagination.next_cursor && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCursor(pagination.next_cursor)}
            >
              Xem trang tiếp theo
            </Button>
          )}
        </div>
      )}

      {/* Edit Activity Entry Dialog */}
      <Dialog
        open={Boolean(editingEntry)}
        onClose={() => setEditingEntry(null)}
        title={`Chỉnh sửa hoạt động (${editingEntry?.entry_date ?? ""})`}
        description="Chuỗi liên tục và tỷ lệ hoàn thành sẽ tự động tính lại sau khi lưu."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingEntry(null)}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleSaveEdit} isLoading={updateEntry.isPending}>
              Lưu thay đổi
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          {habit.tracking_type === "count" && editingEntry?.status === "logged" && (
            <Input
              type="number"
              step="any"
              label={`Số lượng (${habit.unit})`}
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
            />
          )}
          <Textarea
            label="Ghi chú"
            rows={3}
            value={editNote}
            onChange={(e) => setEditNote(e.target.value)}
          />
        </form>
      </Dialog>

      {/* Delete Entry Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingEntry)}
        onClose={() => setDeletingEntry(null)}
        onConfirm={handleConfirmDelete}
        title="Xóa mục hoạt động này?"
        description="Dữ liệu tiến độ, chuỗi và thống kê của thói quen sẽ được tính toán lại ngay lập tức."
        confirmLabel="Xóa mục này"
        destructive
        isLoading={deleteEntry.isPending}
      />
    </div>
  );
}
