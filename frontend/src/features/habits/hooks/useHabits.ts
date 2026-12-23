"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addReminderApi,
  archiveHabitApi,
  createCategoryApi,
  createHabitApi,
  createHabitEntryApi,
  deleteCategoryApi,
  deleteHabitApi,
  deleteHabitEntryApi,
  deleteReminderApi,
  getHabitAnalyticsApi,
  getHabitApi,
  getHabitReportsApi,
  listCategoriesApi,
  listHabitEntriesApi,
  listHabitsApi,
  unarchiveHabitApi,
  updateCategoryApi,
  updateHabitApi,
  updateHabitEntryApi,
  updateReminderApi,
} from "../api";
import type {
  AnalyticsTimeframe,
  Habit,
  HabitCreateInput,
  HabitEntryCreateInput,
  HabitEntryUpdateInput,
  HabitReminderCreateInput,
  HabitUpdateInput,
  ReportsView,
} from "../types";

export const habitKeys = {
  all: ["habits"] as const,
  categories: () => ["habit-categories"] as const,
  list: (archived: boolean, categoryId: string | null) =>
    ["habits", "list", { archived, categoryId }] as const,
  detail: (habitId: string) => ["habits", "detail", habitId] as const,
  entries: (habitId: string, params?: { start_date?: string; end_date?: string; cursor?: string | null }) =>
    ["habits", "entries", habitId, params ?? {}] as const,
  analytics: (habitId: string, timeframe: AnalyticsTimeframe, anchorDate?: string) =>
    ["analytics", "habit", habitId, timeframe, anchorDate ?? "today"] as const,
  reports: (view: ReportsView, anchorDate?: string, categoryId?: string | null) =>
    ["analytics", "reports", view, anchorDate ?? "today", categoryId ?? "all"] as const,
};

function invalidateHabitCaches(queryClient: ReturnType<typeof useQueryClient>, habitId?: string) {
  void queryClient.invalidateQueries({ queryKey: habitKeys.all });
  void queryClient.invalidateQueries({ queryKey: ["analytics"] });
  void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  void queryClient.invalidateQueries({ queryKey: ["calendar"] });
  if (habitId) {
    void queryClient.invalidateQueries({ queryKey: habitKeys.detail(habitId) });
  }
}

// ==================== Categories ====================

export function useCategories(enabled = true) {
  return useQuery({
    queryKey: habitKeys.categories(),
    queryFn: listCategoriesApi,
    enabled,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCategoryApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: habitKeys.categories() });
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      categoryId,
      input,
    }: {
      categoryId: string;
      input: { name?: string; icon?: string; color?: string };
    }) => updateCategoryApi(categoryId, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: habitKeys.categories() });
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) => deleteCategoryApi(categoryId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: habitKeys.categories() });
      void qc.invalidateQueries({ queryKey: habitKeys.all });
    },
  });
}

// ==================== Habits ====================

export function useHabits(archived = false, categoryId: string | null = null) {
  return useQuery({
    queryKey: habitKeys.list(archived, categoryId),
    queryFn: () => listHabitsApi({ archived, category_id: categoryId }),
  });
}

export function useHabit(habitId: string) {
  return useQuery({
    queryKey: habitKeys.detail(habitId),
    queryFn: () => getHabitApi(habitId),
    enabled: Boolean(habitId),
  });
}

export function useCreateHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: HabitCreateInput) => createHabitApi(input),
    onSuccess: () => invalidateHabitCaches(qc),
  });
}

export function useUpdateHabit(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: HabitUpdateInput) => updateHabitApi(habitId, input),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

export function useArchiveHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (habitId: string) => archiveHabitApi(habitId),
    onSuccess: (_, habitId) => invalidateHabitCaches(qc, habitId),
  });
}

export function useUnarchiveHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (habitId: string) => unarchiveHabitApi(habitId),
    onSuccess: (_, habitId) => invalidateHabitCaches(qc, habitId),
  });
}

export function useDeleteHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (habitId: string) => deleteHabitApi(habitId),
    onSuccess: () => invalidateHabitCaches(qc),
  });
}

// ==================== Reminders ====================

export function useAddReminder(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: HabitReminderCreateInput) => addReminderApi(habitId, input),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

export function useUpdateReminder(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      reminderId,
      input,
    }: {
      reminderId: string;
      input: Partial<HabitReminderCreateInput>;
    }) => updateReminderApi(habitId, reminderId, input),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

export function useDeleteReminder(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reminderId: string) => deleteReminderApi(habitId, reminderId),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

// ==================== Habit Entries ====================

export function useHabitEntries(
  habitId: string,
  params?: { start_date?: string; end_date?: string; cursor?: string | null; limit?: number },
) {
  return useQuery({
    queryKey: habitKeys.entries(habitId, params),
    queryFn: () => listHabitEntriesApi(habitId, params),
    enabled: Boolean(habitId),
  });
}

export function useCreateHabitEntry(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: HabitEntryCreateInput) => createHabitEntryApi(habitId, input),
    onMutate: async (input) => {
      // Optimistic progress update for active habit lists when logging for today
      if (input.status === "skipped") return {};
      const previousLists = qc.getQueriesData<Habit[]>({ queryKey: ["habits", "list"] });
      for (const [key, list] of previousLists) {
        if (!list) continue;
        qc.setQueryData<Habit[]>(
          key,
          list.map((h) => {
            if (h.id !== habitId || !h.today_progress) return h;
            const delta = h.tracking_type === "binary" ? h.target_value : (input.amount ?? h.increment_step);
            const nextTotal = h.today_progress.total_amount + delta;
            const ratio = Math.min(1, nextTotal / Math.max(1, h.today_progress.target_value));
            return {
              ...h,
              today_progress: {
                ...h.today_progress,
                total_amount: nextTotal,
                progress_ratio: ratio,
                is_completed:
                  h.goal_direction === "positive"
                    ? nextTotal >= h.today_progress.target_value
                    : nextTotal <= h.today_progress.target_value,
              },
            };
          }),
        );
      }
      return { previousLists };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previousLists) {
        for (const [key, data] of ctx.previousLists) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: () => invalidateHabitCaches(qc, habitId),
  });
}

export function useUpdateHabitEntry(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ entryId, input }: { entryId: string; input: HabitEntryUpdateInput }) =>
      updateHabitEntryApi(habitId, entryId, input),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

export function useDeleteHabitEntry(habitId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (entryId: string) => deleteHabitEntryApi(habitId, entryId),
    onSuccess: () => invalidateHabitCaches(qc, habitId),
  });
}

// ==================== Analytics & Reports ====================

export function useHabitAnalytics(
  habitId: string,
  timeframe: AnalyticsTimeframe = "month",
  anchorDate?: string,
) {
  return useQuery({
    queryKey: habitKeys.analytics(habitId, timeframe, anchorDate),
    queryFn: () => getHabitAnalyticsApi(habitId, { timeframe, anchor_date: anchorDate }),
    enabled: Boolean(habitId),
  });
}

export function useHabitReports(
  view: ReportsView = "month",
  anchorDate?: string,
  categoryId: string | null = null,
) {
  return useQuery({
    queryKey: habitKeys.reports(view, anchorDate, categoryId),
    queryFn: () =>
      getHabitReportsApi({ view, anchor_date: anchorDate, category_id: categoryId }),
  });
}
