from __future__ import annotations

import datetime as dt
import uuid
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, field_validator

GoalPeriod = Literal["daily", "weekly", "monthly", "yearly"]
GoalDirection = Literal["positive", "reduce"]
GoalStatus = Literal["in_progress", "achieved", "exceeded", "missed"]


class GoalCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    habit_id: uuid.UUID | None = None
    period: GoalPeriod = "monthly"
    direction: GoalDirection = "positive"
    target_value: Decimal = Field(gt=0, le=Decimal("10000000"))
    current_value: Decimal = Field(default=Decimal("0"), ge=0, le=Decimal("10000000"))
    unit: str = Field(default="lần", min_length=1, max_length=24)
    color: str = Field(default="lavender", min_length=1, max_length=32)
    effective_from: dt.date | None = None

    @field_validator("title")
    @classmethod
    def _clean_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên mục tiêu không được để trống.")
        return cleaned


class GoalUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    period: GoalPeriod | None = None
    direction: GoalDirection | None = None
    target_value: Decimal | None = Field(default=None, gt=0, le=Decimal("10000000"))
    current_value: Decimal | None = Field(default=None, ge=0, le=Decimal("10000000"))
    unit: str | None = Field(default=None, min_length=1, max_length=24)
    color: str | None = Field(default=None, min_length=1, max_length=32)
    is_active: bool | None = None

    @field_validator("title")
    @classmethod
    def _clean_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên mục tiêu không được để trống.")
        return cleaned


class GoalData(BaseModel):
    id: uuid.UUID
    habit_id: uuid.UUID | None
    habit_name: str | None
    title: str
    period: GoalPeriod
    direction: GoalDirection
    target_value: float
    current_value: float
    unit: str
    color: str
    effective_from: dt.date
    effective_to: dt.date | None
    is_active: bool
    period_start: dt.date
    period_end: dt.date
    progress_ratio: float
    remaining_value: float
    status: GoalStatus
    created_at: dt.datetime
