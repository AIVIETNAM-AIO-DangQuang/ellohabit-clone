"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Bookmark, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { HabitCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useHabits } from "@/features/habits/hooks/useHabits";
import {
  createJournalEntryApi,
  deleteJournalEntryApi,
  listJournalEntriesApi,
  toggleJournalBookmarkApi,
  updateJournalEntryApi,
  type JournalEntry,
} from "@/features/journal/api";
import { RichTextEditor } from "@/features/journal/components/RichTextEditor";
import { resolveHabitColors } from "@/lib/habit-colors";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";

export default function JournalPage() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const { toast } = useToast();
  const qc = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [habitFilter, setHabitFilter] = useState<string>("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [deleting, setDeleting] = useState<JournalEntry | null>(null);

  const [title, setTitle] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(searchInput.trim()), 250);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const journalQuery = useQuery({
    queryKey: ["journal", { q: debouncedQ, bookmarkedOnly, habitFilter }],
    queryFn: () =>
      listJournalEntriesApi({
        q: debouncedQ || undefined,
        bookmarked: bookmarkedOnly ? true : undefined,
        habit_id: habitFilter || null,
      }),
  });
  const habitsQuery = useHabits(false, null);

  const createEntry = useMutation({
    mutationFn: createJournalEntryApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["journal"] }),
  });
  const updateEntry = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Parameters<typeof updateJournalEntryApi>[1];
    }) => updateJournalEntryApi(id, input),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["journal"] }),
  });
  const toggleBookmark = useMutation({
    mutationFn: toggleJournalBookmarkApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["journal"] }),
  });
  const deleteEntry = useMutation({
    mutationFn: deleteJournalEntryApi,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["journal"] }),
  });

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setContentHtml("");
    setSelectedHabits([]);
    setIsBookmarked(false);
    setModalOpen(true);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditing(entry);
    setTitle(entry.title ?? "");
    setContentHtml(entry.content_html);
    setSelectedHabits(
      entry.habits.map((h) => h.habit_id).filter((id): id is string => Boolean(id)),
    );
    setIsBookmarked(entry.is_bookmarked);
    setModalOpen(true);
  };

  const toggleHabitLink = (id: string) => {
    setSelectedHabits((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentHtml.trim()) {
      toast({ title: "Nội dung nhật ký không được để trống", variant: "warning" });
      return;
    }
    try {
      if (editing) {
        await updateEntry.mutateAsync({
          id: editing.id,
          input: {
            title: title.trim() || null,
            content_html: contentHtml,
            is_bookmarked: isBookmarked,
            habit_ids: selectedHabits,
          },
        });
        toast({ title: "Đã cập nhật mục nhật ký", variant: "success" });
      } else {
        await createEntry.mutateAsync({
          title: title.trim() || null,
          content_html: contentHtml,
          is_bookmarked: isBookmarked,
          habit_ids: selectedHabits,
        });
        toast({ title: "Đã lưu mục nhật ký mới", variant: "success" });
      }
      setModalOpen(false);
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể lưu nhật ký",
        variant: "error",
      });
    }
  };

  const entries = journalQuery.data?.items ?? [];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <Button
            variant={bookmarkedOnly ? "brand" : "outline"}
            size="sm"
            aria-pressed={bookmarkedOnly}
            onClick={() => setBookmarkedOnly((prev) => !prev)}
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
            <span>Đã đánh dấu</span>
          </Button>

          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm kiếm nhật ký..."
              aria-label="Tìm kiếm nhật ký"
              className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] pr-3 pl-9 text-sm"
            />
          </div>

          <Select
            aria-label="Lọc nhật ký theo thói quen"
            compact
            value={habitFilter}
            onChange={(e) => setHabitFilter(e.target.value)}
            className="min-w-[148px]"
          >
            <option value="">Tất cả thói quen</option>
            {(habitsQuery.data ?? []).map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </Select>
        </div>

        <Button variant="brand" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Viết nhật ký</span>
        </Button>
      </div>

      {/* Feed */}
      {journalQuery.isLoading ? (
        <div className="space-y-3">
          <HabitCardSkeleton />
          <HabitCardSkeleton />
        </div>
      ) : journalQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách nhật ký."
          onRetry={() => journalQuery.refetch()}
        />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
          title="Chưa có mục nhật ký nào"
          description="Ghi chép lại hành trình rèn luyện, liên kết với thói quen và đánh dấu những khoảnh khắc đáng nhớ."
          actionLabel="Viết mục nhật ký đầu tiên"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Card key={entry.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                <div className="min-w-0">
                  <CardTitle className="truncate">
                    {entry.title || new Date(entry.entry_at).toLocaleDateString("vi-VN")}
                  </CardTitle>
                  <p className="mt-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
                    {new Date(entry.entry_at).toLocaleString("vi-VN")}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={entry.is_bookmarked ? "Bỏ đánh dấu nhật ký" : "Đánh dấu nhật ký"}
                    onClick={() => toggleBookmark.mutate(entry.id)}
                  >
                    <Bookmark
                      className={cn(
                        "h-4 w-4",
                        entry.is_bookmarked
                          ? "fill-[var(--accent-gold)] text-[var(--accent-gold)]"
                          : "text-[var(--text-secondary)]",
                      )}
                      aria-hidden="true"
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Chỉnh sửa nhật ký"
                    onClick={() => openEdit(entry)}
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Xóa nhật ký"
                    onClick={() => setDeleting(entry)}
                    className="text-[var(--accent-coral)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-1">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-primary)]">
                  {entry.content_plain}
                </p>

                {entry.habits.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.habits.map((h, idx) => {
                      const colors = resolveHabitColors(h.habit_color, isDark);
                      return (
                        <span
                          key={`${h.habit_id ?? h.habit_name}-${idx}`}
                          className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                          style={{ backgroundColor: colors.bg, color: colors.fg }}
                        >
                          {h.habit_name}
                        </span>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Compose / Edit Journal Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Chỉnh sửa nhật ký" : "Viết mục nhật ký mới"}
        description="Hỗ trợ định dạng văn bản phong phú, liên kết thói quen và đánh dấu."
        className="max-w-xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              isLoading={createEntry.isPending || updateEntry.isPending}
            >
              {editing ? "Lưu thay đổi" : "Lưu nhật ký"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Tiêu đề (tùy chọn)"
            placeholder="Tóm tắt ngắn cho ngày hôm nay..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <RichTextEditor value={contentHtml} onChange={setContentHtml} />

          {(habitsQuery.data ?? []).length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-[var(--text-secondary)]">
                Liên kết thói quen
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(habitsQuery.data ?? []).map((h) => {
                  const active = selectedHabits.includes(h.id);
                  return (
                    <button
                      key={h.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleHabitLink(h.id)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                          : "border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--text-primary)]",
                      )}
                    >
                      {h.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={isBookmarked}
              onChange={(e) => setIsBookmarked(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <span>Đánh dấu (Bookmark) mục nhật ký này</span>
          </label>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          await deleteEntry.mutateAsync(deleting.id);
          toast({ title: "Đã xóa mục nhật ký", variant: "info" });
          setDeleting(null);
        }}
        title="Xóa mục nhật ký này?"
        description="Hành động này không thể hoàn tác."
        confirmLabel="Xóa"
        destructive
        isLoading={deleteEntry.isPending}
      />
    </div>
  );
}
