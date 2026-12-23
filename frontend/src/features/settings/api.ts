import { apiClient } from "@/lib/api-client";
import type { UserPreferences } from "@/features/auth/types";

export interface NotificationItem {
  id: string;
  type: string;
  reference_type: string | null;
  reference_id: string | null;
  title: string;
  body: string;
  scheduled_for: string | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationList {
  unread_count: number;
  items: NotificationItem[];
}

export async function updatePreferencesApi(
  input: Partial<UserPreferences>,
): Promise<UserPreferences> {
  const res = await apiClient.patch<UserPreferences>("/settings/preferences", input);
  return res.data;
}

export async function changePasswordApi(input: {
  current_password: string;
  new_password: string;
}): Promise<void> {
  await apiClient.post("/settings/password", input);
}

export async function deleteAccountApi(password: string): Promise<void> {
  await apiClient.request("/settings/account", {
    method: "DELETE",
    body: { password },
  });
}

export async function listNotificationsApi(): Promise<NotificationList> {
  const res = await apiClient.get<NotificationList>("/notifications");
  return res.data;
}

export async function markAllNotificationsReadApi(): Promise<void> {
  await apiClient.post("/notifications/read-all");
}
