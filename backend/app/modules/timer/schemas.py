from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

TimerMode = Literal["stopwatch", "countdown"]


class TimerSessionCreateRequest(BaseModel):
    mode: TimerMode
    elapsed_sec: int = Field(ge=1, le=86400)
    target_duration_sec: int | None = Field(default=None, ge=1, le=86400)
    focus_habit_id: uuid.UUID | None = None
    log_to_habit: bool = True
    started_at: dt.datetime | None = None
    ended_at: dt.datetime | None = None
    events_json: list[dict[str, object]] = Field(default_factory=list)
    note: str | None = Field(default=None, max_length=500)


class TimerSessionData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    focus_habit_id: uuid.UUID | None
    habit_name_snapshot: str | None
    habit_entry_id: uuid.UUID | None
    logged_amount: float | None = None
    mode: TimerMode
    target_duration_sec: int | None
    elapsed_sec: int
    events_json: list[dict[str, object]]
    note: str | None
    started_at: dt.datetime
    ended_at: dt.datetime
