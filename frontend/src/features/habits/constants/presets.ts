import type { FrequencyType, GoalDirection, GoalPeriod, TrackingType } from "../types";

export const HABIT_ICON_OPTIONS = [
  { id: "check", label: "Hoàn thành" },
  { id: "droplets", label: "Uống nước" },
  { id: "book-open", label: "Đọc sách" },
  { id: "dumbbell", label: "Tập luyện" },
  { id: "footprints", label: "Đi bộ / Chạy" },
  { id: "brain", label: "Thiền / Học" },
  { id: "heart", label: "Sức khỏe" },
  { id: "moon", label: "Ngủ sớm" },
  { id: "sun", label: "Thức dậy sớm" },
  { id: "code", label: "Lập trình" },
  { id: "pen-tool", label: "Viết lách" },
  { id: "music", label: "Âm nhạc" },
  { id: "apple", label: "Ăn uống lành mạnh" },
  { id: "coffee", label: "Cà phê / Giảm bớt" },
  { id: "ban", label: "Hạn chế" },
  { id: "briefcase", label: "Công việc" },
  { id: "home", label: "Việc nhà" },
  { id: "sparkles", label: "Tự chăm sóc" },
  { id: "flame", label: "Động lực" },
  { id: "target", label: "Mục tiêu" },
] as const;

export const WEEKDAY_OPTIONS = [
  { value: 0, short: "T2", full: "Thứ 2" },
  { value: 1, short: "T3", full: "Thứ 3" },
  { value: 2, short: "T4", full: "Thứ 4" },
  { value: 3, short: "T5", full: "Thứ 5" },
  { value: 4, short: "T6", full: "Thứ 6" },
  { value: 5, short: "T7", full: "Thứ 7" },
  { value: 6, short: "CN", full: "Chủ Nhật" },
] as const;

export const GOAL_PERIOD_LABELS: Record<GoalPeriod, string> = {
  daily: "Hàng ngày",
  weekly: "Hàng tuần",
  monthly: "Hàng tháng",
  yearly: "Hàng năm",
};

export const FREQUENCY_TYPE_LABELS: Record<FrequencyType, string> = {
  every_day: "Mỗi ngày",
  specific_weekdays: "Các thứ cụ thể",
  days_per_week: "Số ngày / tuần",
  custom_interval: "Chu kỳ N ngày",
};

export const STREAK_UNIT_LABELS: Record<string, string> = {
  day: "ngày",
  week: "tuần",
  month: "tháng",
  year: "năm",
};

export interface HabitPreset {
  id: string;
  name: string;
  icon: string;
  color: string;
  tracking_type: TrackingType;
  goal_direction: GoalDirection;
  target_value: number;
  unit: string;
  increment_step: number;
  goal_period: GoalPeriod;
  frequency_type: FrequencyType;
}

export const HABIT_PRESETS: readonly HabitPreset[] = [
  {
    id: "drink-water",
    name: "Uống đủ nước",
    icon: "droplets",
    color: "sky",
    tracking_type: "count",
    goal_direction: "positive",
    target_value: 8,
    unit: "ly",
    increment_step: 1,
    goal_period: "daily",
    frequency_type: "every_day",
  },
  {
    id: "read-book",
    name: "Đọc sách",
    icon: "book-open",
    color: "lavender",
    tracking_type: "count",
    goal_direction: "positive",
    target_value: 20,
    unit: "trang",
    increment_step: 5,
    goal_period: "daily",
    frequency_type: "every_day",
  },
  {
    id: "workout",
    name: "Tập thể dục",
    icon: "dumbbell",
    color: "coral",
    tracking_type: "binary",
    goal_direction: "positive",
    target_value: 1,
    unit: "buổi",
    increment_step: 1,
    goal_period: "daily",
    frequency_type: "days_per_week",
  },
  {
    id: "meditate",
    name: "Thiền chánh niệm",
    icon: "brain",
    color: "mint",
    tracking_type: "count",
    goal_direction: "positive",
    target_value: 15,
    unit: "phút",
    increment_step: 5,
    goal_period: "daily",
    frequency_type: "every_day",
  },
  {
    id: "limit-caffeine",
    name: "Hạn chế cà phê",
    icon: "coffee",
    color: "coffee",
    tracking_type: "count",
    goal_direction: "reduce",
    target_value: 1,
    unit: "tách",
    increment_step: 1,
    goal_period: "daily",
    frequency_type: "every_day",
  },
];
