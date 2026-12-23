from __future__ import annotations

import uuid
from datetime import date, datetime, time
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

TrackingType = Literal["binary", "count"]
GoalDirection = Literal["positive", "reduce"]
GoalPeriod = Literal["daily", "weekly", "monthly", "yearly"]
FrequencyType = Literal["every_day", "specific_weekdays", "days_per_week", "custom_interval"]
EntryStatus = Literal["logged", "skipped"]
EntrySource = Literal["quick", "manual", "timer"]


def _normalize_weekdays(days: list[int] | None) -> list[int] | None:
    if days is None:
        return None
    cleaned = sorted({int(d) for d in days})
    if any(d < 0 or d > 6 for d in cleaned):
        raise ValueError("Ngày trong tuần phải nằm trong khoảng 0 (Thứ 2) đến 6 (Chủ Nhật).")
    return cleaned


class HabitCategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    icon: str = Field(default="sparkles", min_length=1, max_length=40)
    color: str = Field(default="lavender", min_length=1, max_length=32)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên danh mục không được để trống.")
        return cleaned


class HabitCategoryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=40)
    icon: str | None = Field(default=None, min_length=1, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=32)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên danh mục không được để trống.")
        return cleaned


class HabitCategoryData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    icon: str
    color: str
    is_system: bool
    sort_order: int


class HabitReminderCreate(BaseModel):
    reminder_time: time
    weekdays: list[int] = Field(default_factory=lambda: [0, 1, 2, 3, 4, 5, 6])
    enabled: bool = True

    @field_validator("weekdays")
    @classmethod
    def _validate_weekdays(cls, value: list[int]) -> list[int]:
        normalized = _normalize_weekdays(value)
        if not normalized:
            raise ValueError("Vui lòng chọn ít nhất 1 ngày trong tuần cho lời nhắc.")
        return normalized


class HabitReminderUpdate(BaseModel):
    reminder_time: time | None = None
    weekdays: list[int] | None = None
    enabled: bool | None = None

    @field_validator("weekdays")
    @classmethod
    def _validate_weekdays(cls, value: list[int] | None) -> list[int] | None:
        if value is None:
            return None
        normalized = _normalize_weekdays(value)
        if not normalized:
            raise ValueError("Vui lòng chọn ít nhất 1 ngày trong tuần cho lời nhắc.")
        return normalized


class HabitReminderData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    habit_id: uuid.UUID
    reminder_time: time
    weekdays: list[int]
    enabled: bool


class HabitCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    description: str | None = Field(default=None, max_length=500)
    category_id: uuid.UUID | None = None
    icon: str = Field(default="check", min_length=1, max_length=40)
    color: str = Field(default="lavender", min_length=1, max_length=32)
    tracking_type: TrackingType = "binary"
    goal_direction: GoalDirection = "positive"
    target_value: Decimal = Field(default=Decimal("1"), gt=0, le=Decimal("1000000"))
    unit: str = Field(default="lần", min_length=1, max_length=20)
    increment_step: Decimal = Field(default=Decimal("1"), gt=0, le=Decimal("1000000"))
    goal_period: GoalPeriod = "daily"
    frequency_type: FrequencyType = "every_day"
    schedule_weekdays: list[int] | None = None
    schedule_days_per_week: int | None = Field(default=None, ge=1, le=7)
    custom_interval_days: int | None = Field(default=None, ge=2, le=365)
    start_date: date | None = None
    reminders: list[HabitReminderCreate] = Field(default_factory=list)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên thói quen không được để trống.")
        return cleaned

    @field_validator("schedule_weekdays")
    @classmethod
    def _clean_weekdays(cls, value: list[int] | None) -> list[int] | None:
        return _normalize_weekdays(value)

    @model_validator(mode="after")
    def _validate_schedule_consistency(self) -> HabitCreateRequest:
        if self.tracking_type == "binary":
            self.target_value = Decimal("1")
            self.increment_step = Decimal("1")
        if self.frequency_type == "specific_weekdays":
            if not self.schedule_weekdays:
                raise ValueError("Vui lòng chọn ít nhất 1 thứ trong tuần.")
        elif self.frequency_type == "days_per_week":
            if self.schedule_days_per_week is None:
                raise ValueError("Vui lòng nhập số ngày mỗi tuần (1–7).")
        elif self.frequency_type == "custom_interval" and self.custom_interval_days is None:
            raise ValueError("Vui lòng nhập chu kỳ tùy chỉnh (2–365 ngày).")
        return self


class HabitUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    description: str | None = Field(default=None, max_length=500)
    category_id: uuid.UUID | None = None
    icon: str | None = Field(default=None, min_length=1, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=32)
    goal_direction: GoalDirection | None = None
    target_value: Decimal | None = Field(default=None, gt=0, le=Decimal("1000000"))
    unit: str | None = Field(default=None, min_length=1, max_length=20)
    increment_step: Decimal | None = Field(default=None, gt=0, le=Decimal("1000000"))
    goal_period: GoalPeriod | None = None
    frequency_type: FrequencyType | None = None
    schedule_weekdays: list[int] | None = None
    schedule_days_per_week: int | None = Field(default=None, ge=1, le=7)
    custom_interval_days: int | None = Field(default=None, ge=2, le=365)
    start_date: date | None = None

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên thói quen không được để trống.")
        return cleaned

    @field_validator("schedule_weekdays")
    @classmethod
    def _clean_weekdays(cls, value: list[int] | None) -> list[int] | None:
        return _normalize_weekdays(value)


class PeriodProgressData(BaseModel):
    period_start: date
    period_end: date
    total_amount: float
    target_value: float
    progress_ratio: float
    is_completed: bool
    is_exceeded: bool
    is_skipped: bool
    status: str


class HabitData(BaseModel):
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
    schedule_weekdays: list[int] | None
    schedule_days_per_week: int | None
    custom_interval_days: int | None
    start_date: date
    archived_at: datetime | None
    sort_order: int
    created_at: datetime
    reminders: list[HabitReminderData] = Field(default_factory=list)
    current_streak: int = 0
    longest_streak: int = 0
    streak_unit: str = "day"
    completion_rate: float = 0.0
    today_progress: PeriodProgressData | None = None


class HabitEntryCreateRequest(BaseModel):
    entry_date: date | None = None
    amount: Decimal | None = Field(default=None, ge=0, le=Decimal("1000000"))
    status: EntryStatus = "logged"
    source: EntrySource = "quick"
    note: str | None = Field(default=None, max_length=500)
    logged_at: datetime | None = None

    @model_validator(mode="after")
    def _validate_amount_vs_status(self) -> HabitEntryCreateRequest:
        if self.status == "skipped":
            self.amount = Decimal("0")
        elif self.amount is not None and self.amount <= 0:
            raise ValueError("Số lượng ghi nhận phải lớn hơn 0.")
        return self


class HabitEntryUpdateRequest(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0, le=Decimal("1000000"))
    note: str | None = Field(default=None, max_length=500)
    logged_at: datetime | None = None


class HabitEntryData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    habit_id: uuid.UUID
    entry_date: date
    logged_at: datetime
    amount: float
    status: EntryStatus
    source: EntrySource
    note: str | None
    created_at: datetime


class HabitEntryMutationResult(BaseModel):
    entry: HabitEntryData | None
    today_progress: PeriodProgressData
    current_streak: int
    longest_streak: int
    streak_unit: str
    completion_rate: float
