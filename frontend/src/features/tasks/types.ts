export type TaskPriority = "none" | "low" | "medium" | "high";
export type TaskStatus = "pending" | "completed" | "wont_do";
export type TaskStatusFilter = TaskStatus | "all";
export type TaskRecurrenceScope = "this_only" | "this_and_future";
export type RecurrenceType =
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "custom_interval"
  | "custom_weekdays";
export type RecurrenceEndType = "never" | "on_date" | "after_count";

export interface TaskList {
  id: string;
  name: string;
  icon: string;
  color: string;
  is_default: boolean;
  sort_order: number;
  pending_count: number;
}

export interface TaskRecurrenceInput {
  recurrence_type: RecurrenceType;
  interval_value: number;
  weekdays?: number[] | null;
  day_of_month?: number | null;
  end_type: RecurrenceEndType;
  end_date?: string | null;
  max_occurrences?: number | null;
}

export interface TaskRecurrence extends TaskRecurrenceInput {
  id: string;
  occurrences_generated: number;
  anchor_date: string;
  is_active: boolean;
}

export interface Task {
  id: string;
  task_list_id: string;
  recurrence_id: string | null;
  title: string;
  description: string | null;
  category: string | null;
  color: string;
  priority: TaskPriority;
  due_date: string | null;
  end_date: string | null;
  due_time: string | null;
  end_time: string | null;
  occurrence_date: string | null;
  status: TaskStatus;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  is_overdue: boolean;
  recurrence: TaskRecurrence | null;
}

export interface TaskCreateInput {
  title: string;
  description?: string | null;
  task_list_id?: string | null;
  category?: string | null;
  color?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  end_date?: string | null;
  due_time?: string | null;
  end_time?: string | null;
  recurrence?: TaskRecurrenceInput | null;
}

export interface TaskUpdateInput {
  title?: string;
  description?: string | null;
  task_list_id?: string | null;
  category?: string | null;
  color?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  end_date?: string | null;
  due_time?: string | null;
  end_time?: string | null;
  status?: TaskStatus;
  recurrence?: TaskRecurrenceInput | null;
}

export interface TaskCompleteResult {
  task: Task;
  next_task: Task | null;
}
