"use client";

import { useQuery } from "@tanstack/react-query";
import { getCalendarApi } from "../api";
import type { CalendarView } from "../types";

export const calendarKeys = {
  all: ["calendar"] as const,
  view: (view: CalendarView, anchorDate: string, includeCompleted: boolean) =>
    ["calendar", { view, anchorDate, includeCompleted }] as const,
};

export function useCalendar(params: {
  view: CalendarView;
  anchorDate: string;
  includeCompleted: boolean;
}) {
  return useQuery({
    queryKey: calendarKeys.view(params.view, params.anchorDate, params.includeCompleted),
    queryFn: () =>
      getCalendarApi({
        view: params.view,
        anchor_date: params.anchorDate,
        include_completed: params.includeCompleted,
      }),
    placeholderData: (prev) => prev,
  });
}
