"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createHabitEntryApi } from "@/features/habits/api";
import { habitKeys } from "@/features/habits/hooks/useHabits";
import type { HabitEntryCreateInput } from "@/features/habits/types";
import {
  completeTaskApi,
  createTaskApi,
  deleteTaskApi,
  getDashboardApi,
  getTaskApi,
  reopenTaskApi,
  updateTaskApi,
} from "../api";
import type { DashboardData, TaskCreateInput, TaskUpdateInput } from "../types";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  byFilter: (date: string, listId: string | null, search: string) =>
    ["dashboard", { date, listId, search }] as const,
  taskDetail: (taskId: string) => ["tasks", "detail", taskId] as const,
};

function invalidateDashboardAndRelated(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: dashboardKeys.all });
  void qc.invalidateQueries({ queryKey: habitKeys.all });
  void qc.invalidateQueries({ queryKey: ["analytics"] });
}

export function useDashboard(params: { date: string; listId?: string | null; search?: string }) {
  const listId = params.listId ?? null;
  const search = params.search ?? "";
  return useQuery({
    queryKey: dashboardKeys.byFilter(params.date, listId, search),
    queryFn: () =>
      getDashboardApi({
        date: params.date,
        list_id: listId,
        search,
      }),
    placeholderData: (previous) => previous,
  });
}

export function useDashboardTrackHabit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      input,
    }: {
      habitId: string;
      input: HabitEntryCreateInput;
    }) => createHabitEntryApi(habitId, input),
    onMutate: async ({ habitId, input }) => {
      if (input.status === "skipped") return {};
      const previous = qc.getQueriesData<DashboardData>({ queryKey: dashboardKeys.all });
      for (const [key, data] of previous) {
        if (!data) continue;
        const patchHabit = (h: DashboardData["daily_habits"][number]) => {
          if (h.id !== habitId) return h;
          const delta =
            h.tracking_type === "binary" ? h.target_value : (input.amount ?? h.increment_step);
          const nextTotal = h.day_progress.total_amount + delta;
          const ratio = Math.min(1, nextTotal / Math.max(1, h.day_progress.target_value));
          return {
            ...h,
            day_progress: {
              ...h.day_progress,
              total_amount: nextTotal,
              progress_ratio: ratio,
              is_completed:
                h.goal_direction === "positive"
                  ? nextTotal >= h.day_progress.target_value
                  : nextTotal <= h.day_progress.target_value,
            },
          };
        };
        qc.setQueryData<DashboardData>(key, {
          ...data,
          daily_habits: data.daily_habits.map(patchHabit),
          other_habits: data.other_habits.map(patchHabit),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        for (const [key, data] of ctx.previous) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: () => invalidateDashboardAndRelated(qc),
  });
}

export function useToggleDashboardTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, complete }: { taskId: string; complete: boolean }) =>
      complete ? completeTaskApi(taskId) : reopenTaskApi(taskId),
    onMutate: async ({ taskId, complete }) => {
      const previous = qc.getQueriesData<DashboardData>({ queryKey: dashboardKeys.all });
      for (const [key, data] of previous) {
        if (!data) continue;
        qc.setQueryData<DashboardData>(key, {
          ...data,
          tasks: data.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: complete ? "completed" : "pending",
                  is_overdue: complete ? false : t.is_overdue,
                }
              : t,
          ),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        for (const [key, data] of ctx.previous) {
          qc.setQueryData(key, data);
        }
      }
    },
    onSettled: (_data, _err, vars) => {
      invalidateDashboardAndRelated(qc);
      void qc.invalidateQueries({ queryKey: dashboardKeys.taskDetail(vars.taskId) });
    },
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskCreateInput) => createTaskApi(input),
    onSuccess: () => invalidateDashboardAndRelated(qc),
  });
}

export function useTaskDetail(taskId: string) {
  return useQuery({
    queryKey: dashboardKeys.taskDetail(taskId),
    queryFn: () => getTaskApi(taskId),
    enabled: Boolean(taskId),
  });
}

export function useUpdateTask(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskUpdateInput) => updateTaskApi(taskId, input),
    onSuccess: () => {
      invalidateDashboardAndRelated(qc);
      void qc.invalidateQueries({ queryKey: dashboardKeys.taskDetail(taskId) });
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => deleteTaskApi(taskId),
    onSuccess: () => invalidateDashboardAndRelated(qc),
  });
}
