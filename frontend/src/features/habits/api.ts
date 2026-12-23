import { apiClient } from "@/lib/api-client";
import type { PaginationMeta } from "@/types/api";
import type {
  AnalyticsTimeframe,
  Habit,
  HabitAnalytics,
  HabitCategory,
  HabitCreateInput,
  HabitEntry,
  HabitEntryCreateInput,
  HabitEntryMutationResult,
  HabitEntryUpdateInput,
  HabitReminder,
  HabitReminderCreateInput,
  HabitReports,
  HabitUpdateInput,
  ReportsView,
} from "./types";

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

// ==================== Categories ====================

export async function listCategoriesApi(): Promise<HabitCategory[]> {
  const res = await apiClient.get<HabitCategory[]>("/habit-categories");
  return res.data;
}

export async function createCategoryApi(input: {
  name: string;
  icon: string;
  color: string;
}): Promise<HabitCategory> {
  const res = await apiClient.post<HabitCategory>("/habit-categories", input);
  return res.data;
}

export async function updateCategoryApi(
  categoryId: string,
  input: { name?: string; icon?: string; color?: string },
): Promise<HabitCategory> {
  const res = await apiClient.patch<HabitCategory>(`/habit-categories/${categoryId}`, input);
  return res.data;
}

export async function deleteCategoryApi(categoryId: string): Promise<void> {
  await apiClient.delete(`/habit-categories/${categoryId}`);
}

// ==================== Habits ====================

export async function listHabitsApi(params?: {
  archived?: boolean;
  category_id?: string | null;
}): Promise<Habit[]> {
  const query = new URLSearchParams();
  if (params?.archived !== undefined) {
    query.set("archived", String(params.archived));
  }
  if (params?.category_id) {
    query.set("category_id", params.category_id);
  }
  const qs = query.toString();
  const res = await apiClient.get<Habit[]>(`/habits${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getHabitApi(habitId: string): Promise<Habit> {
  const res = await apiClient.get<Habit>(`/habits/${habitId}`);
  return res.data;
}

export async function createHabitApi(input: HabitCreateInput): Promise<Habit> {
  const res = await apiClient.post<Habit>("/habits", input);
  return res.data;
}

export async function updateHabitApi(habitId: string, input: HabitUpdateInput): Promise<Habit> {
  const res = await apiClient.patch<Habit>(`/habits/${habitId}`, input);
  return res.data;
}

export async function archiveHabitApi(habitId: string): Promise<Habit> {
  const res = await apiClient.post<Habit>(`/habits/${habitId}/archive`);
  return res.data;
}

export async function unarchiveHabitApi(habitId: string): Promise<Habit> {
  const res = await apiClient.post<Habit>(`/habits/${habitId}/unarchive`);
  return res.data;
}

export async function deleteHabitApi(habitId: string): Promise<void> {
  await apiClient.delete(`/habits/${habitId}`);
}

// ==================== Reminders ====================

export async function addReminderApi(
  habitId: string,
  input: HabitReminderCreateInput,
): Promise<HabitReminder> {
  const res = await apiClient.post<HabitReminder>(`/habits/${habitId}/reminders`, input);
  return res.data;
}

export async function updateReminderApi(
  habitId: string,
  reminderId: string,
  input: Partial<HabitReminderCreateInput>,
): Promise<HabitReminder> {
  const res = await apiClient.patch<HabitReminder>(
    `/habits/${habitId}/reminders/${reminderId}`,
    input,
  );
  return res.data;
}

export async function deleteReminderApi(habitId: string, reminderId: string): Promise<void> {
  await apiClient.delete(`/habits/${habitId}/reminders/${reminderId}`);
}

// ==================== Habit Entries ====================

export async function listHabitEntriesApi(
  habitId: string,
  params?: {
    start_date?: string;
    end_date?: string;
    cursor?: string | null;
    limit?: number;
  },
): Promise<{ items: HabitEntry[]; pagination?: PaginationMeta | null }> {
  const query = new URLSearchParams();
  if (params?.start_date) query.set("start_date", params.start_date);
  if (params?.end_date) query.set("end_date", params.end_date);
  if (params?.cursor) query.set("cursor", params.cursor);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  const res = await apiClient.get<HabitEntry[]>(`/habits/${habitId}/entries${qs ? `?${qs}` : ""}`);
  return { items: res.data, pagination: res.meta.pagination };
}

export async function createHabitEntryApi(
  habitId: string,
  input: HabitEntryCreateInput,
  idempotencyKey?: string,
): Promise<HabitEntryMutationResult> {
  const res = await apiClient.post<HabitEntryMutationResult>(`/habits/${habitId}/entries`, input, {
    idempotencyKey: idempotencyKey ?? createIdempotencyKey(),
  });
  return res.data;
}

export async function updateHabitEntryApi(
  habitId: string,
  entryId: string,
  input: HabitEntryUpdateInput,
): Promise<HabitEntryMutationResult> {
  const res = await apiClient.patch<HabitEntryMutationResult>(
    `/habits/${habitId}/entries/${entryId}`,
    input,
  );
  return res.data;
}

export async function deleteHabitEntryApi(
  habitId: string,
  entryId: string,
): Promise<HabitEntryMutationResult> {
  const res = await apiClient.delete<HabitEntryMutationResult>(
    `/habits/${habitId}/entries/${entryId}`,
  );
  return res.data;
}

// ==================== Analytics & Reports ====================

export async function getHabitAnalyticsApi(
  habitId: string,
  params?: { timeframe?: AnalyticsTimeframe; anchor_date?: string },
): Promise<HabitAnalytics> {
  const query = new URLSearchParams();
  if (params?.timeframe) query.set("timeframe", params.timeframe);
  if (params?.anchor_date) query.set("anchor_date", params.anchor_date);
  const qs = query.toString();
  const res = await apiClient.get<HabitAnalytics>(
    `/analytics/habits/${habitId}${qs ? `?${qs}` : ""}`,
  );
  return res.data;
}

export async function getHabitReportsApi(params?: {
  view?: ReportsView;
  anchor_date?: string;
  category_id?: string | null;
}): Promise<HabitReports> {
  const query = new URLSearchParams();
  if (params?.view) query.set("view", params.view);
  if (params?.anchor_date) query.set("anchor_date", params.anchor_date);
  if (params?.category_id) query.set("category_id", params.category_id);
  const qs = query.toString();
  const res = await apiClient.get<HabitReports>(`/analytics/reports${qs ? `?${qs}` : ""}`);
  return res.data;
}
