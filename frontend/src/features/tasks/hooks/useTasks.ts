"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  completeTaskApi,
  createTaskApi,
  createTaskListApi,
  deleteTaskApi,
  deleteTaskListApi,
  getTaskByIdApi,
  listTaskListsApi,
  listTasksApi,
  reopenTaskApi,
  updateTaskApi,
  updateTaskListApi,
  type ListTasksParams,
} from "../api";
import type { TaskCreateInput, TaskRecurrenceScope, TaskUpdateInput } from "../types";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => ["task-lists"] as const,
  list: (params?: ListTasksParams) => ["tasks", "list", params ?? {}] as const,
  detail: (taskId: string) => ["tasks", "detail", taskId] as const,
};

function invalidateAllTaskViews(qc: ReturnType<typeof useQueryClient>, taskId?: string) {
  void qc.invalidateQueries({ queryKey: taskKeys.all });
  void qc.invalidateQueries({ queryKey: taskKeys.lists() });
  void qc.invalidateQueries({ queryKey: ["dashboard"] });
  void qc.invalidateQueries({ queryKey: ["calendar"] });
  if (taskId) {
    void qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
  }
}

export function useTaskLists(enabled = true) {
  return useQuery({
    queryKey: taskKeys.lists(),
    queryFn: listTaskListsApi,
    enabled,
  });
}

export function useCreateTaskList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createTaskListApi,
    onSuccess: () => invalidateAllTaskViews(qc),
  });
}

export function useUpdateTaskList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      listId,
      input,
    }: {
      listId: string;
      input: { name?: string; icon?: string; color?: string };
    }) => updateTaskListApi(listId, input),
    onSuccess: () => invalidateAllTaskViews(qc),
  });
}

export function useDeleteTaskList() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (listId: string) => deleteTaskListApi(listId),
    onSuccess: () => invalidateAllTaskViews(qc),
  });
}

export function useTasks(params?: ListTasksParams) {
  return useQuery({
    queryKey: taskKeys.list(params),
    queryFn: () => listTasksApi(params),
    placeholderData: (prev) => prev,
  });
}

export function useTask(taskId: string) {
  return useQuery({
    queryKey: taskKeys.detail(taskId),
    queryFn: () => getTaskByIdApi(taskId),
    enabled: Boolean(taskId),
  });
}

export function useCreateTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskCreateInput) => createTaskApi(input),
    onSuccess: () => invalidateAllTaskViews(qc),
  });
}

export function useUpdateTaskMutation(taskId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      scope = "this_only",
    }: {
      input: TaskUpdateInput;
      scope?: TaskRecurrenceScope;
    }) => updateTaskApi(taskId, input, scope),
    onSuccess: () => invalidateAllTaskViews(qc, taskId),
  });
}

export function useCompleteTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => completeTaskApi(taskId),
    onSuccess: (_res, taskId) => invalidateAllTaskViews(qc, taskId),
  });
}

export function useReopenTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => reopenTaskApi(taskId),
    onSuccess: (_res, taskId) => invalidateAllTaskViews(qc, taskId),
  });
}

export function useDeleteTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      scope = "this_only",
    }: {
      taskId: string;
      scope?: TaskRecurrenceScope;
    }) => deleteTaskApi(taskId, scope),
    onSuccess: (_res, vars) => invalidateAllTaskViews(qc, vars.taskId),
  });
}
