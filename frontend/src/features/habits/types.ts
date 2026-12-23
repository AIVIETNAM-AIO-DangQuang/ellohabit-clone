export type TrackingType = "binary" | "count";
export type GoalDirection = "positive" | "reduce";
export type GoalPeriod = "daily" | "weekly" | "monthly" | "yearly";
export type FrequencyType =
  | "every_day"
  | "specific_weekdays"
  | "days_per_week"
  | "custom_interval";
export type EntryStatus = "logged" | "skipped";
export type EntrySource = "quick" | "manual" | "timer";
export type AnalyticsTimeframe = "day" | "week" | "month" | "year" | "all";
export type ReportsView = "week" | "month" | "year";

export interface HabitCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  is_system: boolean;
  sort_order: number;
}

export interface HabitReminder {
  id: string;
  habit_id: string;
  reminder_time: string;
  weekdays: number[];
  enabled: boolean;
}

export interface PeriodProgress {
  period_start: string;
  period_end: string;
  total_amount: number;
  target_value: number;
  progress_ratio: number;
  is_completed: boolean;
  is_exceeded: boolean;
  is_skipped: boolean;
  status: string;
}

export interface Habit {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  icon: string;
  color: string;
  tracking_type: TrackingType;
  goal_direction: GoalDirection;
  target_value: number;
  unit: string;
  increment_step: number;
  goal_period: GoalPeriod;
  frequency_type: FrequencyType;
  schedule_weekdays: number[] | null;
  schedule_days_per_week: number | null;
  custom_interval_days: number | null;
  start_date: string;
  archived_at: string | null;
  sort_order: number;
  created_at: string;
  reminders: HabitReminder[];
  current_streak: number;
  longest_streak: number;
  streak_unit: string;
  completion_rate: number;
  today_progress: PeriodProgress | null;
}

export interface HabitReminderCreateInput {
  reminder_time: string;
  weekdays: number[];
  enabled: boolean;
}

export interface HabitCreateInput {
  name: string;
  description?: string | null;
  category_id?: string | null;
  icon: string;
  color: string;
  tracking_type: TrackingType;
  goal_direction: GoalDirection;
  target_value: number;
  unit: string;
  increment_step: number;
  goal_period: GoalPeriod;
  frequency_type: FrequencyType;
  schedule_weekdays?: number[] | null;
  schedule_days_per_week?: number | null;
  custom_interval_days?: number | null;
  start_date?: string | null;
  reminders?: HabitReminderCreateInput[];
}

export interface HabitUpdateInput {
  name?: string;
  description?: string | null;
  category_id?: string | null;
  icon?: string;
  color?: string;
  goal_direction?: GoalDirection;
  target_value?: number;
  unit?: string;
  increment_step?: number;
  goal_period?: GoalPeriod;
  frequency_type?: FrequencyType;
  schedule_weekdays?: number[] | null;
  schedule_days_per_week?: number | null;
  custom_interval_days?: number | null;
  start_date?: string;
}

export interface HabitEntry {
  id: string;
  habit_id: string;
  entry_date: string;
  logged_at: string;
  amount: number;
  status: EntryStatus;
  source: EntrySource;
  note: string | null;
  created_at: string;
}

export interface HabitEntryCreateInput {
  entry_date?: string;
  amount?: number;
  status?: EntryStatus;
  source?: EntrySource;
  note?: string | null;
  logged_at?: string;
}

export interface HabitEntryUpdateInput {
  amount?: number;
  note?: string | null;
  logged_at?: string;
}

export interface HabitEntryMutationResult {
  entry: HabitEntry | null;
  today_progress: PeriodProgress;
  current_streak: number;
  longest_streak: number;
  streak_unit: string;
  completion_rate: number;
}

export interface ChartPoint {
  label: string;
  date_key: string;
  value: number;
  completed: boolean;
}

export interface StreakSegment {
  start_date: string;
  end_date: string;
  length: number;
}

export interface HeatmapCell {
  date: string;
  amount: number;
  ratio: number;
  status: string;
}

export interface HabitAnalytics {
  habit_id: string;
  timeframe: AnalyticsTimeframe;
  anchor_date: string;
  current_streak: number;
  longest_streak: number;
  streak_unit: string;
  completion_rate: number;
  completed_periods: number;
  scheduled_periods: number;
  total_amount: number;
  average_per_period: number;
  daily_record: number;
  daily_record_date: string | null;
  weekly_record: number;
  monthly_record: number;
  streaks_history: StreakSegment[];
  today_progress: PeriodProgress;
  chart_points: ChartPoint[];
  month_cells: HeatmapCell[];
}

export interface HabitReportItem {
  habit_id: string;
  name: string;
  color: string;
  unit: string;
  target_value: number;
  goal_period: string;
  completion_rate: number;
  current_streak: number;
  cells: HeatmapCell[];
}

export interface HabitReports {
  view: ReportsView;
  anchor_date: string;
  period_start: string;
  period_end: string;
  items: HabitReportItem[];
}
