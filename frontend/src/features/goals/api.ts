import { apiClient } from "@/lib/api-client";

export type GoalPeriod = "daily" | "weekly" | "monthly" | "yearly";
export type GoalDirection = "positive" | "reduce";
export type GoalStatus = "in_progress" | "achieved" | "exceeded" | "missed";

export interface GoalItem {
  id: string;
  habit_id: string | null;
  habit_name: string | null;
  title: string;
  period: GoalPeriod;
  direction: GoalDirection;
  target_value: number;
  current_value: number;
  unit: string;
  color: string;
  effective_from: string;
  effective_to: string | null;
  is_active: boolean;
  period_start: string;
  period_end: string;
  progress_ratio: number;
  remaining_value: number;
  status: GoalStatus;
  created_at: string;
}

export interface GoalCreateInput {
  title: string;
  habit_id?: string | null;
  period: GoalPeriod;
  direction: GoalDirection;
  target_value: number;
  current_value?: number;
  unit: string;
  color: string;
}

export interface GoalUpdateInput {
  title?: string;
  period?: GoalPeriod;
  direction?: GoalDirection;
  target_value?: number;
  current_value?: number;
  unit?: string;
  color?: string;
  is_active?: boolean;
}

export async function listGoalsApi(period?: GoalPeriod | null): Promise<GoalItem[]> {
  const qs = period ? `?period=${period}` : "";
  const res = await apiClient.get<GoalItem[]>(`/goals${qs}`);
  return res.data;
}

export async function createGoalApi(input: GoalCreateInput): Promise<GoalItem> {
  const res = await apiClient.post<GoalItem>("/goals", input);
  return res.data;
}

export async function updateGoalApi(goalId: string, input: GoalUpdateInput): Promise<GoalItem> {
  const res = await apiClient.patch<GoalItem>(`/goals/${goalId}`, input);
  return res.data;
}

export async function deleteGoalApi(goalId: string): Promise<void> {
  await apiClient.delete(`/goals/${goalId}`);
}
