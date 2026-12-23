from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.modules.tasks.domain.recurrence_engine import RecurrenceEndType, RecurrenceType

TaskPriority = Literal["none", "low", "medium", "high"]
TaskStatus = Literal["pending", "completed", "wont_do"]
TaskRecurrenceScope = Literal["this_only", "this_and_future"]


def _clean_weekdays(days: list[int] | None) -> list[int] | None:
    if days is None:
        return None
    cleaned = sorted({int(d) for d in days})
    if any(d < 0 or d > 6 for d in cleaned):
        raise ValueError("Ngày trong tuần phải nằm trong khoảng 0 (Thứ 2) đến 6 (Chủ Nhật).")
    return cleaned


class TaskListCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    icon: str = Field(default="list-todo", min_length=1, max_length=40)
    color: str = Field(default="indigo", min_length=1, max_length=32)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên danh sách công việc không được để trống.")
        return cleaned


class TaskListUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=60)
    icon: str | None = Field(default=None, min_length=1, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=32)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên danh sách công việc không được để trống.")
        return cleaned


class TaskListData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    icon: str
    color: str
    is_default: bool
    sort_order: int
    pending_count: int = 0


class TaskRecurrenceInput(BaseModel):
    recurrence_type: RecurrenceType
    interval_value: int = Field(default=1, ge=1, le=365)
    weekdays: list[int] | None = None
    day_of_month: int | None = Field(default=None, ge=1, le=31)
    end_type: RecurrenceEndType = "never"
    end_date: dt.date | None = None
    max_occurrences: int | None = Field(default=None, ge=1, le=1000)

    @field_validator("weekdays")
    @classmethod
    def _validate_weekdays(cls, value: list[int] | None) -> list[int] | None:
        return _clean_weekdays(value)

    @model_validator(mode="after")
    def _validate_rule(self) -> TaskRecurrenceInput:
        if self.recurrence_type == "custom_weekdays" and not self.weekdays:
            raise ValueError("Vui lòng chọn ít nhất 1 thứ trong tuần cho lịch lặp.")
        if self.end_type == "on_date" and self.end_date is None:
            raise ValueError("Vui lòng chọn ngày kết thúc lặp.")
        if self.end_type == "after_count" and self.max_occurrences is None:
            raise ValueError("Vui lòng nhập số lần lặp tối đa.")
        return self


class TaskRecurrenceData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    recurrence_type: RecurrenceType
    interval_value: int
    weekdays: list[int] | None
    day_of_month: int | None
    end_type: RecurrenceEndType
    end_date: dt.date | None
    max_occurrences: int | None
    occurrences_generated: int
    anchor_date: dt.date
    is_active: bool


class TaskCreateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    task_list_id: uuid.UUID | None = None
    category: str | None = Field(default=None, max_length=40)
    color: str = Field(default="indigo", min_length=1, max_length=32)
    priority: TaskPriority = "none"
    due_date: dt.date | None = None
    end_date: dt.date | None = None
    due_time: dt.time | None = None
    end_time: dt.time | None = None
    recurrence: TaskRecurrenceInput | None = None

    @field_validator("title")
    @classmethod
    def _clean_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tiêu đề công việc không được để trống.")
        return cleaned

    @field_validator("category")
    @classmethod
    def _clean_category(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None

    @model_validator(mode="after")
    def _validate_dates_and_times(self) -> TaskCreateRequest:
        if self.end_date is not None:
            if self.due_date is None:
                raise ValueError("Vui lòng chọn ngày bắt đầu/đến hạn trước khi đặt ngày kết thúc.")
            if self.end_date < self.due_date:
                raise ValueError("Ngày kết thúc không được trước ngày bắt đầu.")
        if self.end_time is not None:
            if self.due_time is None:
                raise ValueError("Vui lòng chọn giờ bắt đầu trước khi đặt giờ kết thúc.")
            if self.end_time <= self.due_time:
                raise ValueError("Giờ kết thúc phải sau giờ bắt đầu.")
        if self.recurrence is not None:
            if self.due_date is None:
                raise ValueError("Công việc lặp lại bắt buộc phải có ngày đến hạn.")
            if (
                self.recurrence.end_type == "on_date"
                and self.recurrence.end_date is not None
                and self.recurrence.end_date < self.due_date
            ):
                raise ValueError("Ngày kết thúc lặp không được trước ngày bắt đầu.")
        return self


class TaskUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    task_list_id: uuid.UUID | None = None
    category: str | None = Field(default=None, max_length=40)
    color: str | None = Field(default=None, min_length=1, max_length=32)
    priority: TaskPriority | None = None
    due_date: dt.date | None = None
    end_date: dt.date | None = None
    due_time: dt.time | None = None
    end_time: dt.time | None = None
    status: TaskStatus | None = None
    recurrence: TaskRecurrenceInput | None = None

    @field_validator("title")
    @classmethod
    def _clean_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tiêu đề công việc không được để trống.")
        return cleaned

    @field_validator("category")
    @classmethod
    def _clean_category(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class TaskData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    task_list_id: uuid.UUID
    recurrence_id: uuid.UUID | None = None
    title: str
    description: str | None
    category: str | None
    color: str
    priority: TaskPriority
    due_date: dt.date | None
    end_date: dt.date | None = None
    due_time: dt.time | None
    end_time: dt.time | None
    occurrence_date: dt.date | None = None
    status: TaskStatus
    completed_at: dt.datetime | None
    sort_order: int
    created_at: dt.datetime
    is_overdue: bool = False
    recurrence: TaskRecurrenceData | None = None


class TaskCompleteData(BaseModel):
    task: TaskData
    next_task: TaskData | None = None
