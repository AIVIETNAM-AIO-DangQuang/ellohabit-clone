import { apiClient } from "@/lib/api-client";

export interface QuitMilestone {
  label: string;
  target_sec: number;
  achieved: boolean;
  progress_ratio: number;
}

export interface QuitRelapse {
  id: string;
  quit_tracker_id: string;
  previous_start_at: string;
  relapsed_at: string;
  streak_duration_sec: number;
  note: string | null;
  created_at: string;
}

export interface QuitTracker {
  id: string;
  name: string;
  reason: string | null;
  icon: string;
  color: string;
  quit_start_at: string;
  milestone_notifications_enabled: boolean;
  elapsed_sec: number;
  longest_streak_sec: number;
  achieved_milestones_count: number;
  next_milestone_label: string;
  next_milestone_target_sec: number;
  next_milestone_progress_ratio: number;
  milestones: QuitMilestone[];
  relapses: QuitRelapse[];
  created_at: string;
}

export async function listQuitTrackersApi(): Promise<QuitTracker[]> {
  const res = await apiClient.get<QuitTracker[]>("/quit-trackers");
  return res.data;
}

export async function createQuitTrackerApi(input: {
  name: string;
  reason?: string | null;
  color?: string;
  quit_start_at?: string;
  milestone_notifications_enabled?: boolean;
}): Promise<QuitTracker> {
  const res = await apiClient.post<QuitTracker>("/quit-trackers", input);
  return res.data;
}

export async function logQuitRelapseApi(
  trackerId: string,
  input: { note?: string | null },
): Promise<QuitTracker> {
  const res = await apiClient.post<QuitTracker>(`/quit-trackers/${trackerId}/relapses`, input);
  return res.data;
}

export async function deleteQuitTrackerApi(trackerId: string): Promise<void> {
  await apiClient.delete(`/quit-trackers/${trackerId}`);
}
