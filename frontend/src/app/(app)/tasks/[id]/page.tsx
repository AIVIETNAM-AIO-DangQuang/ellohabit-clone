"use client";

import { ArrowLeft, CheckCircle2, Circle, Repeat, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { StatCardSkeleton } from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/feedback/Toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RecurrencePicker } from "@/features/tasks/components/RecurrencePicker";
import {
  useCompleteTaskMutation,
  useDeleteTaskMutation,
  useReopenTaskMutation,
  useTask,
  useTaskLists,
  useUpdateTaskMutation,
} from "@/features/tasks/hooks/useTasks";
import type {
  TaskPriority,
  TaskRecurrenceInput,
  TaskRecurrenceScope,
} from "@/features/tasks/types";
import { ApiRequestError } from "@/types/api";

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const taskId = params.id;
  const taskQuery = useTask(taskId);
  const listsQuery = useTaskLists();
  const updateTask = useUpdateTaskMutation(taskId);
  const completeTask = useCompleteTaskMutation();
  const reopenTask = useReopenTaskMutation();
  const deleteTask = useDeleteTaskMutation();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [taskListId, setTaskListId] = useState("");
  const [category, setCategory] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("none");
  const [recurrence, setRecurrence] = useState<TaskRecurrenceInput | null>(null);
  const [scope, setScope] = useState<TaskRecurrenceScope>("this_only");
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    const t = taskQuery.data;
    if (!t) return;
    setTitle(t.title);
    setDescription(t.description ?? "");
    setTaskListId(t.task_list_id);
    setCategory(t.category ?? "");
    setDueDate(t.due_date ?? "");
    setEndDate(t.end_date ?? "");
    setDueTime(t.due_time ? t.due_time.slice(0, 5) : "");
    setEndTime(t.end_time ? t.end_time.slice(0, 5) : "");
    setPriority(t.priority);
    setRecurrence(
      t.recurrence
        ? {
            recurrence_type: t.recurrence.recurrence_type,
            interval_value: t.recurrence.interval_value,
            weekdays: t.recurrence.weekdays,
            day_of_month: t.recurrence.day_of_month,
            end_type: t.recurrence.end_type,
            end_date: t.recurrence.end_date,
            max_occurrences: t.recurrence.max_occurrences,
          }
        : null,
    );
  }, [taskQuery.data]);

  if (taskQuery.isLoading) {
    return <StatCardSkeleton />;
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <ErrorState
        title="Không tìm thấy công việc"
        message="Công việc này không tồn tại hoặc đã bị xóa."
        onRetry={() => taskQuery.refetch()}
      />
    );
  }

  const task = taskQuery.data;
  const isCompleted = task.status === "completed";

  const handleToggle = async () => {
    try {
      if (isCompleted) {
        await reopenTask.mutateAsync(task.id);
        toast({ title: "Đã mở lại công việc", variant: "info" });
      } else {
        const res = await completeTask.mutateAsync(task.id);
        toast({
          title: "Đã hoàn thành công việc!",
          description: res.next_task
            ? `Đã tạo lần lặp kế tiếp vào ngày ${res.next_task.due_date}.`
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "Tiêu đề công việc không được để trống", variant: "warning" });
      return;
    }
    try {
      await updateTask.mutateAsync({
        input: {
          title: title.trim(),
          description: description.trim() || null,
          task_list_id: taskListId || null,
          category: category.trim() || null,
          due_date: dueDate || null,
          end_date: endDate || null,
          due_time: dueTime ? `${dueTime}:00` : null,
          end_time: endTime ? `${endTime}:00` : null,
          priority,
          recurrence,
        },
        scope,
      });
      toast({ title: "Đã lưu thay đổi công việc", variant: "success" });
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể cập nhật công việc",
        variant: "error",
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask.mutateAsync({ taskId: task.id, scope });
      toast({ title: `Đã xóa công việc "${task.title}"`, variant: "info" });
      router.push("/tasks");
    } catch (err) {
      toast({
        title: err instanceof ApiRequestError ? err.message : "Không thể xóa công việc",
        variant: "error",
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Danh sách công việc</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isCompleted ? "secondary" : "primary"}
            size="sm"
            isLoading={completeTask.isPending || reopenTask.isPending}
            onClick={handleToggle}
          >
            {isCompleted ? (
              <>
                <Circle className="h-4 w-4" aria-hidden="true" />
                <span>Mở lại</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Hoàn thành</span>
              </>
            )}
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Xóa</span>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <span>Chi tiết công việc</span>
            {task.recurrence && (
              <Badge variant="outline">
                <Repeat className="h-3 w-3" aria-hidden="true" />
                Lặp định kỳ
              </Badge>
            )}
          </CardTitle>
          <Badge variant={isCompleted ? "success" : task.is_overdue ? "danger" : "neutral"}>
            {isCompleted ? "Đã hoàn thành" : task.is_overdue ? "Quá hạn" : "Đang thực hiện"}
          </Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <Input label="Tiêu đề" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Textarea
              label="Mô tả"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="task-detail-list"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  Danh sách
                </label>
                <select
                  id="task-detail-list"
                  value={taskListId}
                  onChange={(e) => setTaskListId(e.target.value)}
                  className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {(listsQuery.data ?? []).map((tl) => (
                    <option key={tl.id} value={tl.id}>
                      {tl.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Danh mục"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="task-detail-priority"
                  className="text-sm font-medium text-[var(--text-primary)]"
                >
                  Ưu tiên
                </label>
                <select
                  id="task-detail-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="h-11 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="none">Không ưu tiên</option>
                  <option value="low">Thấp</option>
                  <option value="medium">Trung bình</option>
                  <option value="high">Cao</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                type="date"
                label="Ngày bắt đầu / đến hạn"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <Input
                type="date"
                label="Ngày kết thúc (kéo dài nhiều ngày)"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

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

            <RecurrencePicker value={recurrence} onChange={setRecurrence} />

            {task.recurrence_id && (
              <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]/50 px-3 py-2 text-xs">
                <span className="font-medium">Phạm vi cập nhật/xóa:</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="detail-scope"
                    checked={scope === "this_only"}
                    onChange={() => setScope("this_only")}
                  />
                  <span>Chỉ lần này</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    name="detail-scope"
                    checked={scope === "this_and_future"}
                    onChange={() => setScope("this_and_future")}
                  />
                  <span>Lần này và các lần lặp tiếp theo</span>
                </label>
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" variant="brand" isLoading={updateTask.isPending}>
                Lưu thay đổi
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title={`Xóa công việc "${task.title}"?`}
        description={
          task.recurrence_id && scope === "this_and_future"
            ? "Sẽ xóa công việc này và dừng toàn bộ các lần lặp tương lai (giữ lại lịch sử các lần đã hoàn thành)."
            : "Công việc này sẽ bị xóa vĩnh viễn."
        }
        confirmLabel="Xóa công việc"
        destructive
        isLoading={deleteTask.isPending}
      />
    </div>
  );
}
