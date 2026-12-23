from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, time

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    SmallInteger,
    String,
    Text,
    Time,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base

_WEEKDAYS_TYPE = ARRAY(SmallInteger).with_variant(JSON(), "sqlite")


class TaskList(Base):
    """User-owned task list (every user has exactly one default 'Mặc định' list)."""

    __tablename__ = "task_lists"
    __table_args__ = (
        Index("uq_task_lists_user_lower_name", "user_id", text("LOWER(name)"), unique=True),
        Index(
            "uq_task_lists_default",
            "user_id",
            unique=True,
            postgresql_where=text("is_default = true"),
            sqlite_where=text("is_default = 1"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(60), nullable=False)
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="list-todo")
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="indigo")
    is_default: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )


class TaskRecurrence(Base):
    """Fixed-schedule recurrence rule governing recurring tasks and virtual projections."""

    __tablename__ = "task_recurrences"
    __table_args__ = (
        CheckConstraint(
            "recurrence_type IN ("
            "'daily', 'weekly', 'monthly', 'yearly', 'custom_interval', 'custom_weekdays'"
            ")",
            name="task_recurrences_type_valid",
        ),
        CheckConstraint(
            "interval_value >= 1 AND interval_value <= 365",
            name="task_recurrences_interval_valid",
        ),
        CheckConstraint(
            "day_of_month IS NULL OR (day_of_month >= 1 AND day_of_month <= 31)",
            name="task_recurrences_dom_valid",
        ),
        CheckConstraint(
            "end_type IN ('never', 'on_date', 'after_count')",
            name="task_recurrences_end_type_valid",
        ),
        Index("ix_task_recurrences_user_active", "user_id", "is_active"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    recurrence_type: Mapped[str] = mapped_column(String(24), nullable=False)
    interval_value: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    weekdays: Mapped[list[int] | None] = mapped_column(_WEEKDAYS_TYPE, nullable=True)
    day_of_month: Mapped[int | None] = mapped_column(SmallInteger, nullable=True)
    end_type: Mapped[str] = mapped_column(String(16), nullable=False, default="never")
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    max_occurrences: Mapped[int | None] = mapped_column(Integer, nullable=True)
    occurrences_generated: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    anchor_date: Mapped[date] = mapped_column(Date, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )


class Task(Base):
    """User-owned task entity supporting multi-day spans and recurrence linkage."""

    __tablename__ = "tasks"
    __table_args__ = (
        CheckConstraint(
            "priority IN ('none', 'low', 'medium', 'high')",
            name="tasks_priority_valid",
        ),
        CheckConstraint(
            "status IN ('pending', 'completed', 'wont_do')",
            name="tasks_status_valid",
        ),
        CheckConstraint(
            "end_time IS NULL OR (due_time IS NOT NULL AND end_time > due_time)",
            name="tasks_end_time_after_due_time",
        ),
        CheckConstraint(
            "end_date IS NULL OR (due_date IS NOT NULL AND end_date >= due_date)",
            name="tasks_end_date_after_due_date",
        ),
        Index("ix_tasks_user_due_status", "user_id", "due_date", "status"),
        Index("ix_tasks_user_list_status", "user_id", "task_list_id", "status", "sort_order"),
        Index(
            "uq_tasks_recurrence_occurrence",
            "recurrence_id",
            "occurrence_date",
            unique=True,
            postgresql_where=text("recurrence_id IS NOT NULL AND occurrence_date IS NOT NULL"),
            sqlite_where=text("recurrence_id IS NOT NULL AND occurrence_date IS NOT NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    task_list_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("task_lists.id", ondelete="RESTRICT"),
        nullable=False,
    )
    recurrence_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("task_recurrences.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[str | None] = mapped_column(String(40), nullable=True)
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="indigo")
    priority: Mapped[str] = mapped_column(String(16), nullable=False, default="none")
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    due_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    end_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    occurrence_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="pending")
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
