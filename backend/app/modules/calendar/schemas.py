from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, Field

CalendarView = Literal["day", "week", "month"]
CalendarItemKind = Literal["habit", "task"]


class CalendarEventData(BaseModel):
    id: str
    kind: CalendarItemKind
    source_id: uuid.UUID
    title: str
    description: str | None = None
    date: dt.date
    span_start_date: dt.date
    span_end_date: dt.date
    is_multi_day: bool = False
    is_all_day: bool = True
    start_time: dt.time | None = None
    end_time: dt.time | None = None
    color: str
    icon: str
    status: str  # completed | partial | incomplete | skipped | exceeded | pending | wont_do
    is_completed: bool = False
    is_overdue: bool = False
    is_virtual: bool = False
    priority: str | None = None
    category: str | None = None
    progress_text: str | None = None
    recurrence_id: uuid.UUID | None = None


class CalendarDaySummaryData(BaseModel):
    date: dt.date
    total_count: int
    completed_count: int
    completion_rate: float
    habits_count: int
    tasks_count: int
    is_today: bool
    is_in_current_month: bool = True


class CalendarData(BaseModel):
    view: CalendarView
    anchor_date: dt.date
    today_local: dt.date
    timezone: str
    week_starts_on: Literal["monday", "sunday"]
    window_start: dt.date
    window_end: dt.date
    include_completed: bool
    all_day_items: list[CalendarEventData] = Field(default_factory=list)
    timed_blocks: list[CalendarEventData] = Field(default_factory=list)
    daily_summaries: list[CalendarDaySummaryData] = Field(default_factory=list)
    upcoming_items: list[CalendarEventData] = Field(default_factory=list)
