from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, Field

from app.modules.habits.schemas import (
    FrequencyType,
    GoalDirection,
    GoalPeriod,
    PeriodProgressData,
    TrackingType,
)
from app.modules.tasks.schemas import TaskData, TaskListData


class DailySummaryData(BaseModel):
    completed_count: int
    total_count: int
    completion_rate: float
    habits_completed: int
    habits_total: int
    tasks_completed: int
    tasks_total: int


class StreakSummaryData(BaseModel):
    best_current_streak: int
    best_current_streak_habit_name: str | None
    best_current_streak_unit: str
    best_longest_streak: int
    active_streaks_count: int
    total_active_habits: int


class WeeklyProgressDayData(BaseModel):
    date: dt.date
    weekday_index: int  # 0=Mon .. 6=Sun
    completed_count: int
    total_count: int
    completion_rate: float
    is_today: bool
    is_selected: bool


class DashboardHabitItemData(BaseModel):
    id: uuid.UUID
    category_id: uuid.UUID | None
    name: str
    description: str | None
    icon: str
    color: str
    tracking_type: TrackingType
    goal_direction: GoalDirection
    target_value: float
    unit: str
    increment_step: float
    goal_period: GoalPeriod
    frequency_type: FrequencyType
    start_date: dt.date
    current_streak: int
    longest_streak: int
    streak_unit: str
    completion_rate: float
    day_progress: PeriodProgressData


class UpcomingReminderData(BaseModel):
    id: uuid.UUID
    habit_id: uuid.UUID
    habit_name: str
    habit_icon: str
    habit_color: str
    reminder_time: dt.time
    is_past: bool
    is_habit_completed: bool


class RecentActivityItemData(BaseModel):
    id: str
    type: Literal["habit_entry", "task_completed"]
    target_id: uuid.UUID
    title: str
    subtitle: str
    color: str
    occurred_at: dt.datetime


class DashboardData(BaseModel):
    date: dt.date
    today_local: dt.date
    timezone: str
    week_starts_on: Literal["monday", "sunday"]
    greeting_name: str
    daily_summary: DailySummaryData
    streak_summary: StreakSummaryData
    weekly_progress: list[WeeklyProgressDayData] = Field(default_factory=list)
    daily_habits: list[DashboardHabitItemData] = Field(default_factory=list)
    other_habits: list[DashboardHabitItemData] = Field(default_factory=list)
    tasks: list[TaskData] = Field(default_factory=list)
    task_lists: list[TaskListData] = Field(default_factory=list)
    upcoming_reminders: list[UpcomingReminderData] = Field(default_factory=list)
    recent_activity: list[RecentActivityItemData] = Field(default_factory=list)
