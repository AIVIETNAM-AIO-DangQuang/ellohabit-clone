import { apiClient } from "@/lib/api-client";

export type TimerMode = "stopwatch" | "countdown";

export interface TimerSession {
  id: string;
  focus_habit_id: string | null;
  habit_name_snapshot: string | null;
  habit_entry_id: string | null;
  logged_amount: number | null;
  mode: TimerMode;
  target_duration_sec: number | null;
  elapsed_sec: number;
  events_json: Record<string, unknown>[];
  note: string | null;
  started_at: string;
  ended_at: string;
}

export async function listTimerSessionsApi(limit = 30): Promise<TimerSession[]> {
  const res = await apiClient.get<TimerSession[]>(`/timer/sessions?limit=${limit}`);
  return res.data;
}

export async function createTimerSessionApi(input: {
  mode: TimerMode;
  elapsed_sec: number;
  target_duration_sec?: number | null;
  focus_habit_id?: string | null;
  log_to_habit?: boolean;
  note?: string | null;
}): Promise<TimerSession> {
  const idem =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `timer_${Date.now()}`;
  const res = await apiClient.post<TimerSession>("/timer/sessions", input, {
    idempotencyKey: idem,
  });
  return res.data;
}

export async function deleteTimerSessionApi(sessionId: string): Promise<void> {
  await apiClient.delete(`/timer/sessions/${sessionId}`);
}
