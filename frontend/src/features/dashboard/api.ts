import { apiClient } from "@/lib/api-client";
import type { DashboardData, TaskCreateInput, TaskItem, TaskUpdateInput } from "./types";

export async function getDashboardApi(params?: {
  date?: string;
  list_id?: string | null;
  search?: string;
}): Promise<DashboardData> {
  const query = new URLSearchParams();
  if (params?.date) query.set("date", params.date);
  if (params?.list_id) query.set("list_id", params.list_id);
  if (params?.search && params.search.trim()) query.set("search", params.search.trim());
  const qs = query.toString();
  const res = await apiClient.get<DashboardData>(`/dashboard${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getTaskApi(taskId: string): Promise<TaskItem> {
  const res = await apiClient.get<TaskItem>(`/tasks/${taskId}`);
  return res.data;
}

export async function createTaskApi(input: TaskCreateInput): Promise<TaskItem> {
  const res = await apiClient.post<TaskItem>("/tasks", input);
  return res.data;
}

export async function updateTaskApi(taskId: string, input: TaskUpdateInput): Promise<TaskItem> {
  const res = await apiClient.patch<TaskItem>(`/tasks/${taskId}`, input);
  return res.data;
}

export async function completeTaskApi(taskId: string): Promise<TaskItem> {
  const res = await apiClient.post<{ task: TaskItem; next_task: TaskItem | null } | TaskItem>(
    `/tasks/${taskId}/complete`,
  );
  return "task" in res.data ? res.data.task : res.data;
}

export async function reopenTaskApi(taskId: string): Promise<TaskItem> {
  const res = await apiClient.post<TaskItem>(`/tasks/${taskId}/reopen`);
  return res.data;
}

export async function deleteTaskApi(taskId: string): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}`);
}
