"use client";

import {
  AlertCircle,
  Check,
  Clock,
  Edit3,
  Flag,
  FolderKanban,
  ListTodo,
  Plus,
  Repeat,
  Search,
  Tag,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { TaskCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { RECURRENCE_LABELS } from "@/features/tasks/components/RecurrencePicker";
import { TaskFormDialog } from "@/features/tasks/components/TaskFormDialog";
import { TaskListManagerDialog } from "@/features/tasks/components/TaskListManagerDialog";
import {
  useCompleteTaskMutation,
  useDeleteTaskMutation,
  useReopenTaskMutation,
  useTaskLists,
  useTasks,
} from "@/features/tasks/hooks/useTasks";
import type {
  Task,
  TaskPriority,
  TaskRecurrenceScope,
  TaskStatusFilter,
} from "@/features/tasks/types";
import { getTodayLocalDate } from "@/lib/date-tz";
import { cn } from "@/lib/utils";
import { ApiRequestError } from "@/types/api";

const PRIORITY_BADGE: Record<TaskPriority, { label: string; className: string } | null> = {
  none: null,
  low: { label: "Thấp", className: "text-[var(--text-secondary)]" },
  medium: { label: "Trung bình", className: "text-amber-600 dark:text-amber-400" },
  high: { label: "Cao", className: "text-[var(--accent-coral)]" },
};

export default function TasksPage() {
  const { toast } = useToast();
  const today = useMemo(() => getTodayLocalDate(), []);

  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("pending");
  const [selectedListId, setSelectedListId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "">("");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [cursor, setCursor] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [listManagerOpen, setListManagerOpen] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleteScope, setDeleteScope] = useState<TaskRecurrenceScope>("this_only");

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setCursor(null);
    }, 250);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const listsQuery = useTaskLists();
  const tasksQuery = useTasks({
    list_id: selectedListId,
    status: statusFilter,
    priority: priorityFilter || null,
    search: debouncedSearch,
    cursor,
    limit: 30,
  });

  const completeTask = useCompleteTaskMutation();
  const reopenTask = useReopenTaskMutation();
  const deleteTask = useDeleteTaskMutation();

  const taskLists = listsQuery.data ?? [];
  const tasks = useMemo(() => tasksQuery.data?.items ?? [], [tasksQuery.data?.items]);
  const pagination = tasksQuery.data?.pagination;

  // Group tasks logically by timeline bucket
  const grouped = useMemo(() => {
    const buckets: { id: string; label: string; items: Task[] }[] = [
      { id: "overdue", label: "Quá hạn", items: [] },
      { id: "today", label: "Hôm nay", items: [] },
      { id: "upcoming", label: "Sắp tới", items: [] },
      { id: "nodate", label: "Chưa có hạn", items: [] },
      { id: "done", label: "Đã hoàn thành / Không làm", items: [] },
    ];
    for (const t of tasks) {
      if (t.status !== "pending") {
        buckets[4]!.items.push(t);
      } else if (t.is_overdue) {
        buckets[0]!.items.push(t);
      } else if (!t.due_date) {
        buckets[3]!.items.push(t);
      } else if (t.due_date <= today && (t.end_date ? t.end_date >= today : t.due_date === today)) {
        buckets[1]!.items.push(t);
      } else {
        buckets[2]!.items.push(t);
      }
    }
    return buckets.filter((b) => b.items.length > 0);
  }, [tasks, today]);

  const handleToggleTask = async (task: Task) => {
    try {
      if (task.status === "completed") {
        await reopenTask.mutateAsync(task.id);
        toast({ title: `Đã mở lại "${task.title}"`, variant: "info" });
      } else {
        const res = await completeTask.mutateAsync(task.id);
        toast({
          title: `Hoàn thành "${task.title}"!`,
          description: res.next_task
            ? `Đã tự động tạo lần lặp tiếp theo vào ngày ${res.next_task.due_date}.`
            : undefined,
          variant: "success",
        });
      }
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật trạng thái",
        variant: "error",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    try {
      await deleteTask.mutateAsync({ taskId: deletingTask.id, scope: deleteScope });
      toast({ title: `Đã xóa "${deletingTask.title}"`, variant: "info" });
      setDeletingTask(null);
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa công việc",
        variant: "error",
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl<TaskStatusFilter>
          ariaLabel="Lọc theo trạng thái công việc"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setCursor(null);
          }}
          options={[
            { value: "pending", label: "Đang chờ" },
            { value: "completed", label: "Đã xong" },
            { value: "all", label: "Tất cả" },
          ]}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            aria-label="Quản lý danh sách công việc"
            onClick={() => setListManagerOpen(true)}
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Danh sách</span>
          </Button>
          <Button
            variant="brand"
            size="sm"
            onClick={() => {
              setEditingTask(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tạo công việc</span>
          </Button>
        </div>
      </div>

      {/* Search & Priority Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm kiếm công việc, mô tả, danh mục..."
            aria-label="Tìm kiếm công việc"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          />
        </div>

        <Select
          aria-label="Lọc theo mức độ ưu tiên"
          compact
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value as TaskPriority | "");
            setCursor(null);
          }}
          className="h-10 min-w-[160px] text-sm"
        >
          <option value="">Tất cả ưu tiên</option>
          <option value="high">Ưu tiên Cao</option>
          <option value="medium">Ưu tiên Trung bình</option>
          <option value="low">Ưu tiên Thấp</option>
          <option value="none">Không ưu tiên</option>
        </Select>
      </div>

      {/* Task List Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Lọc theo danh sách">
        <button
          type="button"
          role="tab"
          aria-selected={selectedListId === null}
          onClick={() => {
            setSelectedListId(null);
            setCursor(null);
          }}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            selectedListId === null
              ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
              : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)]",
          )}
        >
          Tất cả danh sách
        </button>
        {taskLists.map((tl) => {
          const active = selectedListId === tl.id;
          return (
            <button
              key={tl.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedListId(active ? null : tl.id);
                setCursor(null);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)]",
              )}
            >
              <span>{tl.name}</span>
              <span className="tabular-nums opacity-75">({tl.pending_count})</span>
            </button>
          );
        })}
      </div>

      {/* Content Area: Loading / Error / Empty / Grouped Tasks */}
      {tasksQuery.isLoading ? (
        <div className="space-y-2.5">
          <TaskCardSkeleton />
          <TaskCardSkeleton />
          <TaskCardSkeleton />
        </div>
      ) : tasksQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách công việc."
          onRetry={() => tasksQuery.refetch()}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="h-6 w-6" aria-hidden="true" />}
          title={debouncedSearch ? "Không tìm thấy công việc phù hợp" : "Chưa có công việc nào"}
          description={
            debouncedSearch
              ? "Thử thay đổi từ khóa tìm kiếm hoặc bỏ bộ lọc hiện tại."
              : "Tạo công việc mới với ngày đến hạn, mức độ ưu tiên hoặc lịch lặp lại tự động."
          }
          actionLabel={!debouncedSearch ? "Tạo công việc đầu tiên" : undefined}
          onAction={
            !debouncedSearch
              ? () => {
                  setEditingTask(null);
                  setFormOpen(true);
                }
              : undefined
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.id} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <h2
                  className={cn(
                    "text-sm font-semibold",
                    group.id === "overdue"
                      ? "text-[var(--accent-coral)]"
                      : "text-[var(--text-primary)]",
                  )}
                >
                  {group.label}
                </h2>
                <Badge variant={group.id === "overdue" ? "danger" : "neutral"}>
                  {group.items.length}
                </Badge>
              </div>

              <div className="space-y-2">
                {group.items.map((task) => {
                  const isDone = task.status === "completed";
                  const prio = PRIORITY_BADGE[task.priority];
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        "flex min-h-[56px] items-center justify-between gap-2.5 rounded-[var(--radius-md)] border bg-[var(--surface-card)] px-2.5 py-2 transition-colors hover:border-[var(--border-strong)]",
                        task.is_overdue && !isDone
                          ? "border-[var(--accent-coral)]/70"
                          : "border-[var(--border-subtle)]",
                      )}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={
                            isDone ? `Mở lại công việc ${task.title}` : `Hoàn thành công việc ${task.title}`
                          }
                          onClick={() => handleToggleTask(task)}
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] transition-colors hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                        >
                          <span
                            className={cn(
                              "flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border-[1.5px] transition-all duration-150",
                              isDone
                                ? "border-[var(--accent-emerald)] bg-[var(--accent-emerald)] text-white"
                                : "border-[var(--border-strong)] bg-[var(--surface-card)] text-transparent",
                            )}
                          >
                            <Check
                              className={cn("h-3.5 w-3.5", isDone && "hh-animate-pop")}
                              strokeWidth={2.75}
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/tasks/${task.id}`}
                            className={cn(
                              "block truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)] hover:underline",
                              isDone && "line-through opacity-60",
                            )}
                          >
                            {task.title}
                          </Link>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
                            {task.due_date && (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 tabular-nums",
                                  task.is_overdue && !isDone && "font-medium text-[var(--accent-coral)]",
                                )}
                              >
                                {task.is_overdue && !isDone ? (
                                  <AlertCircle className="h-3 w-3" aria-hidden="true" />
                                ) : (
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                )}
                                {task.end_date && task.end_date !== task.due_date
                                  ? `${task.due_date} → ${task.end_date}`
                                  : task.due_date}
                                {task.due_time ? ` · ${task.due_time.slice(0, 5)}` : ""}
                              </span>
                            )}

                            {prio && (
                              <span className={cn("inline-flex items-center gap-1 font-medium", prio.className)}>
                                <Flag className="h-3 w-3" aria-hidden="true" />
                                {prio.label}
                              </span>
                            )}

                            {task.category && (
                              <span className="inline-flex items-center gap-1">
                                <Tag className="h-3 w-3" aria-hidden="true" />
                                {task.category}
                              </span>
                            )}

                            {task.recurrence && (
                              <Badge variant="outline">
                                <Repeat className="h-3 w-3" aria-hidden="true" />
                                {RECURRENCE_LABELS[task.recurrence.recurrence_type]}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Chỉnh sửa công việc ${task.title}`}
                          onClick={() => {
                            setEditingTask(task);
                            setFormOpen(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Xóa công việc ${task.title}`}
                          onClick={() => {
                            setDeleteScope("this_only");
                            setDeletingTask(task);
                          }}
                          className="text-[var(--accent-coral)]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {(cursor || pagination?.has_more) && (
            <div className="flex items-center justify-between pt-2">
              <Button variant="outline" size="sm" disabled={!cursor} onClick={() => setCursor(null)}>
                Về trang đầu
              </Button>
              {pagination?.has_more && pagination.next_cursor && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCursor(pagination.next_cursor)}
                >
                  Xem thêm
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Task Dialog */}
      <TaskFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        taskLists={taskLists}
        task={editingTask}
        defaultDate={today}
      />

      {/* Task List Manager */}
      <TaskListManagerDialog
        open={listManagerOpen}
        onClose={() => setListManagerOpen(false)}
        taskLists={taskLists}
      />

      {/* Delete Task Confirmation (with scope selector for recurring tasks) */}
      <Dialog
        open={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        title={`Xóa công việc "${deletingTask?.title ?? ""}"?`}
        description={
          deletingTask?.recurrence_id
            ? "Đây là công việc lặp lại. Chọn phạm vi xóa phù hợp:"
            : "Công việc này sẽ bị xóa vĩnh viễn."
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeletingTask(null)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              isLoading={deleteTask.isPending}
              onClick={handleConfirmDelete}
            >
              {deletingTask?.recurrence_id && deleteScope === "this_and_future"
                ? "Xóa & dừng lặp"
                : "Xóa công việc"}
            </Button>
          </>
        }
      >
        {deletingTask?.recurrence_id ? (
          <div className="space-y-2 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="tasks-page-delete-scope"
                checked={deleteScope === "this_only"}
                onChange={() => setDeleteScope("this_only")}
              />
              <span>Chỉ xóa lần thực hiện này</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="tasks-page-delete-scope"
                checked={deleteScope === "this_and_future"}
                onChange={() => setDeleteScope("this_and_future")}
              />
              <span>Xóa lần này và dừng toàn bộ các lần lặp tương lai</span>
            </label>
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            Hành động này không thể hoàn tác.
          </p>
        )}
      </Dialog>
    </div>
  );
}
