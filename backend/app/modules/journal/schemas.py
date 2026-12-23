from __future__ import annotations

import datetime as dt
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


class JournalLabelCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    color: str = Field(default="lavender", min_length=1, max_length=32)

    @field_validator("name")
    @classmethod
    def _clean_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên nhãn không được để trống.")
        return cleaned


class JournalLabelData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    color: str


class JournalHabitLinkData(BaseModel):
    habit_id: uuid.UUID | None
    habit_name: str
    habit_color: str


class JournalCreateRequest(BaseModel):
    title: str | None = Field(default=None, max_length=120)
    content_html: str = Field(min_length=1, max_length=50000)
    entry_at: dt.datetime | None = None
    is_bookmarked: bool = False
    habit_ids: list[uuid.UUID] = Field(default_factory=list)
    label_ids: list[uuid.UUID] = Field(default_factory=list)


class JournalUpdateRequest(BaseModel):
    title: str | None = Field(default=None, max_length=120)
    content_html: str | None = Field(default=None, min_length=1, max_length=50000)
    entry_at: dt.datetime | None = None
    is_bookmarked: bool | None = None
    habit_ids: list[uuid.UUID] | None = None
    label_ids: list[uuid.UUID] | None = None


class JournalEntryData(BaseModel):
    id: uuid.UUID
    title: str | None
    content_html: str
    content_plain: str
    entry_at: dt.datetime
    is_bookmarked: bool
    habits: list[JournalHabitLinkData] = Field(default_factory=list)
    labels: list[JournalLabelData] = Field(default_factory=list)
    created_at: dt.datetime
    updated_at: dt.datetime
