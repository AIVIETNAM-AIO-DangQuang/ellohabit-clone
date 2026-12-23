import type {
  FrequencyType,
  GoalDirection,
  GoalPeriod,
  PeriodProgress,
  TrackingType,
} from "@/features/habits/types";

export type TaskPriority = "none" | "low" | "medium" | "high";
export type TaskStatus = "pending" | "completed" | "wont_do";

export interface TaskListItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  is_default: boolean;
  sort_order: number;
}

export interface TaskItem {
  id: string;
  task_list_id: string;
  title: string;
  description: string | null;
  category: string | null;
  color: string;
  priority: TaskPriority;
  due_date: string | null;
  due_time: string | null;
  end_time: string | null;
  status: TaskStatus;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  is_overdue: boolean;
}

export interface TaskCreateInput {
  title: string;
  description?: string | null;
  task_list_id?: string | null;
  category?: string | null;
  color?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  due_time?: string | null;
  end_time?: string | null;
}

export interface TaskUpdateInput {
  title?: string;
  description?: string | null;
  task_list_id?: string | null;
  category?: string | null;
  color?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  due_time?: string | null;
  end_time?: string | null;
  status?: TaskStatus;
}

export interface DailySummary {
  completed_count: number;
  total_count: number;
  completion_rate: number;
  habits_completed: number;
  habits_total: number;
  tasks_completed: number;
  tasks_total: number;
}

export interface StreakSummary {
  best_current_streak: number;
  best_current_streak_habit_name: string | null;
  best_current_streak_unit: string;
  best_longest_streak: number;
  active_streaks_count: number;
  total_active_habits: number;
}

export interface WeeklyProgressDay {
  date: string;
  weekday_index: number;
  completed_count: number;
  total_count: number;
  completion_rate: number;
  is_today: boolean;
  is_selected: boolean;
}

export interface DashboardHabitItem {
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
  start_date: string;
  current_streak: number;
  longest_streak: number;
  streak_unit: string;
  completion_rate: number;
  day_progress: PeriodProgress;
}

export interface UpcomingReminder {
  id: string;
  habit_id: string;
  habit_name: string;
  habit_icon: string;
  habit_color: string;
  reminder_time: string;
  is_past: boolean;
  is_habit_completed: boolean;
}

export interface RecentActivityItem {
  id: string;
  type: "habit_entry" | "task_completed";
  target_id: string;
  title: string;
  subtitle: string;
  color: string;
  occurred_at: string;
}

export interface DashboardData {
  date: string;
  today_local: string;
  timezone: string;
  week_starts_on: "monday" | "sunday";
  greeting_name: string;
  daily_summary: DailySummary;
  streak_summary: StreakSummary;
  weekly_progress: WeeklyProgressDay[];
  daily_habits: DashboardHabitItem[];
  other_habits: DashboardHabitItem[];
  tasks: TaskItem[];
  task_lists: TaskListItem[];
  upcoming_reminders: UpcomingReminder[];
  recent_activity: RecentActivityItem[];
}
