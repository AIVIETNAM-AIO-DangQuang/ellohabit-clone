import { apiClient } from "@/lib/api-client";
import type { PaginationMeta } from "@/types/api";

export interface JournalLabel {
  id: string;
  name: string;
  color: string;
}

export interface JournalHabitLink {
  habit_id: string | null;
  habit_name: string;
  habit_color: string;
}

export interface JournalEntry {
  id: string;
  title: string | null;
  content_html: string;
  content_plain: string;
  entry_at: string;
  is_bookmarked: boolean;
  habits: JournalHabitLink[];
  labels: JournalLabel[];
  created_at: string;
  updated_at: string;
}

export async function listJournalEntriesApi(params?: {
  q?: string;
  bookmarked?: boolean;
  habit_id?: string | null;
  label_id?: string | null;
  cursor?: string | null;
  limit?: number;
}): Promise<{ items: JournalEntry[]; pagination?: PaginationMeta | null }> {
  const query = new URLSearchParams();
  if (params?.q && params.q.trim()) query.set("q", params.q.trim());
  if (params?.bookmarked !== undefined) query.set("bookmarked", String(params.bookmarked));
  if (params?.habit_id) query.set("habit_id", params.habit_id);
  if (params?.label_id) query.set("label_id", params.label_id);
  if (params?.cursor) query.set("cursor", params.cursor);
  if (params?.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  const res = await apiClient.get<JournalEntry[]>(`/journal${qs ? `?${qs}` : ""}`);
  return { items: res.data, pagination: res.meta.pagination };
}

export async function createJournalEntryApi(input: {
  title?: string | null;
  content_html: string;
  is_bookmarked?: boolean;
  habit_ids?: string[];
  label_ids?: string[];
}): Promise<JournalEntry> {
  const res = await apiClient.post<JournalEntry>("/journal", input);
  return res.data;
}

export async function updateJournalEntryApi(
  entryId: string,
  input: {
    title?: string | null;
    content_html?: string;
    is_bookmarked?: boolean;
    habit_ids?: string[];
    label_ids?: string[];
  },
): Promise<JournalEntry> {
  const res = await apiClient.patch<JournalEntry>(`/journal/${entryId}`, input);
  return res.data;
}

export async function toggleJournalBookmarkApi(entryId: string): Promise<JournalEntry> {
  const res = await apiClient.post<JournalEntry>(`/journal/${entryId}/bookmark`);
  return res.data;
}

export async function deleteJournalEntryApi(entryId: string): Promise<void> {
  await apiClient.delete(`/journal/${entryId}`);
}
