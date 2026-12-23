from __future__ import annotations

import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel

from app.modules.habits.schemas import PeriodProgressData


class ChartPointData(BaseModel):
    label: str
    date_key: date
    value: float
    completed: bool


class StreakSegmentData(BaseModel):
    start_date: date
    end_date: date
    length: int


class HeatmapCellData(BaseModel):
    date: date
    amount: float
    ratio: float
    status: str


class HabitAnalyticsData(BaseModel):
    habit_id: uuid.UUID
    timeframe: Literal["day", "week", "month", "year", "all"]
    anchor_date: date
    current_streak: int
    longest_streak: int
    streak_unit: str
    completion_rate: float
    completed_periods: int
    scheduled_periods: int
    total_amount: float
    average_per_period: float
    daily_record: float
    daily_record_date: date | None
    weekly_record: float
    monthly_record: float
    streaks_history: list[StreakSegmentData]
    today_progress: PeriodProgressData
    chart_points: list[ChartPointData]
    month_cells: list[HeatmapCellData]


class HabitReportItemData(BaseModel):
    habit_id: uuid.UUID
    name: str
    color: str
    unit: str
    target_value: float
    goal_period: str
    completion_rate: float
    current_streak: int
    cells: list[HeatmapCellData]


class HabitReportsData(BaseModel):
    view: Literal["week", "month", "year"]
    anchor_date: date
    period_start: date
    period_end: date
    items: list[HabitReportItemData]
