import { apiClient } from "@/lib/api-client";
import type { PaginationMeta } from "@/types/api";
import type {
  Task,
  TaskCompleteResult,
  TaskCreateInput,
  TaskList,
  TaskPriority,
  TaskRecurrenceScope,
  TaskStatusFilter,
  TaskUpdateInput,
} from "./types";

// ==================== Task Lists ====================

export async function listTaskListsApi(): Promise<TaskList[]> {
  const res = await apiClient.get<TaskList[]>("/task-lists");
  return res.data;
}

export async function createTaskListApi(input: {
  name: string;
  icon?: string;
  color?: string;
}): Promise<TaskList> {
  const res = await apiClient.post<TaskList>("/task-lists", input);
  return res.data;
}

export async function updateTaskListApi(
  listId: string,
  input: { name?: string; icon?: string; color?: string },
): Promise<TaskList> {
  const res = await apiClient.patch<TaskList>(`/task-lists/${listId}`, input);
  return res.data;
}

export async function deleteTaskListApi(listId: string): Promise<void> {
  await apiClient.delete(`/task-lists/${listId}`);
}

// ==================== Tasks ====================

export interface ListTasksParams {
  list_id?: string | null;
  status?: TaskStatusFilter;
  priority?: TaskPriority | null;
  category?: string | null;
  due_before?: string | null;
  due_after?: string | null;
  search?: string;
  cursor?: string | null;
  limit?: number;
}

export async function listTasksApi(
  params?: ListTasksParams,
): Promise<{ items: Task[]; pagination?: PaginationMeta | null }> {
  const query = new URLSearchParams();
  if (params?.list_id) query.set("list_id", params.list_id);
  if (params?.status) query.set("status", params.status);
  if (params?.priority) query.set("priority", params.priority);
  if (params?.category) query.set("category", params.category);
  if (params?.due_before) query.set("due_before", params.due_before);
  if (params?.due_after) query.set("due_after", params.due_after);
  if (params?.search && params.search.trim()) query.set("search", params.search.trim());
  if (params?.cursor) query.set("cursor", params.cursor);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  const res = await apiClient.get<Task[]>(`/tasks${qs ? `?${qs}` : ""}`);
  return { items: res.data, pagination: res.meta.pagination };
}

export async function getTaskByIdApi(taskId: string): Promise<Task> {
  const res = await apiClient.get<Task>(`/tasks/${taskId}`);
  return res.data;
}

export async function createTaskApi(input: TaskCreateInput): Promise<Task> {
  const res = await apiClient.post<Task>("/tasks", input);
  return res.data;
}

export async function updateTaskApi(
  taskId: string,
  input: TaskUpdateInput,
  scope: TaskRecurrenceScope = "this_only",
): Promise<Task> {
  const res = await apiClient.patch<Task>(`/tasks/${taskId}?scope=${scope}`, input);
  return res.data;
}

export async function completeTaskApi(taskId: string): Promise<TaskCompleteResult> {
  const res = await apiClient.post<TaskCompleteResult>(`/tasks/${taskId}/complete`);
  return res.data;
}

export async function reopenTaskApi(taskId: string): Promise<Task> {
  const res = await apiClient.post<Task>(`/tasks/${taskId}/reopen`);
  return res.data;
}

export async function deleteTaskApi(
  taskId: string,
  scope: TaskRecurrenceScope = "this_only",
): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}?scope=${scope}`);
}
