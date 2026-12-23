export type CalendarView = "day" | "week" | "month";
export type CalendarItemKind = "habit" | "task";

export interface CalendarEvent {
  id: string;
  kind: CalendarItemKind;
  source_id: string;
  title: string;
  description: string | null;
  date: string;
  span_start_date: string;
  span_end_date: string;
  is_multi_day: boolean;
  is_all_day: boolean;
  start_time: string | null;
  end_time: string | null;
  color: string;
  icon: string;
  status: string;
  is_completed: boolean;
  is_overdue: boolean;
  is_virtual: boolean;
  priority: string | null;
  category: string | null;
  progress_text: string | null;
  recurrence_id: string | null;
}

export interface CalendarDaySummary {
  date: string;
  total_count: number;
  completed_count: number;
  completion_rate: number;
  habits_count: number;
  tasks_count: number;
  is_today: boolean;
  is_in_current_month: boolean;
}

export interface CalendarData {
  view: CalendarView;
  anchor_date: string;
  today_local: string;
  timezone: string;
  week_starts_on: "monday" | "sunday";
  window_start: string;
  window_end: string;
  include_completed: boolean;
  all_day_items: CalendarEvent[];
  timed_blocks: CalendarEvent[];
  daily_summaries: CalendarDaySummary[];
  upcoming_items: CalendarEvent[];
}
