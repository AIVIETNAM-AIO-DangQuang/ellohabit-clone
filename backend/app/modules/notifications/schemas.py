from __future__ import annotations

import datetime as dt
import uuid

from pydantic import BaseModel, ConfigDict


class NotificationData(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    type: str
    reference_type: str | None
    reference_id: uuid.UUID | None
    title: str
    body: str
    scheduled_for: dt.datetime | None
    read_at: dt.datetime | None
    created_at: dt.datetime


class NotificationListData(BaseModel):
    unread_count: int
    items: list[NotificationData]
