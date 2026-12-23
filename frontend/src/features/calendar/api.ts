import { apiClient } from "@/lib/api-client";
import type { CalendarData, CalendarView } from "./types";

export async function getCalendarApi(params: {
  view: CalendarView;
  anchor_date: string;
  include_completed: boolean;
}): Promise<CalendarData> {
  const query = new URLSearchParams({
    view: params.view,
    anchor_date: params.anchor_date,
    include_completed: String(params.include_completed),
  });
  const res = await apiClient.get<CalendarData>(`/calendar?${query.toString()}`);
  return res.data;
}
