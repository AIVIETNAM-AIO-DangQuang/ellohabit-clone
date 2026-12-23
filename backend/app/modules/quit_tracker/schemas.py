from __future__ import annotations

import datetime as dt
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


class QuitTrackerCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    reason: str | None = Field(default=None, max_length=500)
    icon: str = Field(default="ban", min_length=1, max_length=40)
    color: str = Field(default="coral", min_length=1, max_length=32)
    quit_start_at: dt.datetime | None = None
    milestone_notifications_enabled: bool = True

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên mục tiêu từ bỏ không được để trống.")
        return cleaned


class QuitTrackerUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=80)
    reason: str | None = Field(default=None, max_length=500)
    icon: str | None = Field(default=None, min_length=1, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=32)
    quit_start_at: dt.datetime | None = None
    milestone_notifications_enabled: bool | None = None

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên mục tiêu từ bỏ không được để trống.")
        return cleaned


class QuitRelapseCreateRequest(BaseModel):
    relapsed_at: dt.datetime | None = None
    note: str | None = Field(default=None, max_length=500)


class QuitRelapseData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    quit_tracker_id: uuid.UUID
    previous_start_at: dt.datetime
    relapsed_at: dt.datetime
    streak_duration_sec: int
    note: str | None
    created_at: dt.datetime


class QuitMilestoneData(BaseModel):
    label: str
    target_sec: int
    achieved: bool
    progress_ratio: float


class QuitTrackerData(BaseModel):
    id: uuid.UUID
    name: str
    reason: str | None
    icon: str
    color: str
    quit_start_at: dt.datetime
    milestone_notifications_enabled: bool
    elapsed_sec: int
    longest_streak_sec: int
    achieved_milestones_count: int
    next_milestone_label: str
    next_milestone_target_sec: int
    next_milestone_progress_ratio: float
    milestones: list[QuitMilestoneData] = Field(default_factory=list)
    relapses: list[QuitRelapseData] = Field(default_factory=list)
    created_at: dt.datetime
