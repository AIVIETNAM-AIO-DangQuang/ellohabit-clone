from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, time
from decimal import Decimal

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    Time,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin

_INT_ARRAY_TYPE = ARRAY(SmallInteger).with_variant(JSON(), "sqlite")


class HabitCategory(UUIDPrimaryKeyMixin, Base):
    """System or user-defined category grouping habits."""

    __tablename__ = "habit_categories"
    __table_args__ = (
        CheckConstraint("LENGTH(TRIM(name)) >= 1", name="habit_cat_name_nonempty"),
        Index("uq_habit_categories_user_name", "user_id", text("LOWER(name)"), unique=True),
        Index("ix_habit_categories_user_order", "user_id", "sort_order"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(40), nullable=False)
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="sparkles")
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="lavender")
    is_system: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class Habit(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Habit definition consolidating its active schedule fields (DEC-04)."""

    __tablename__ = "habits"
    __table_args__ = (
        CheckConstraint("LENGTH(TRIM(name)) >= 1", name="habits_name_nonempty"),
        CheckConstraint("tracking_type IN ('binary', 'count')", name="habits_tracking_type_valid"),
        CheckConstraint("goal_direction IN ('positive', 'reduce')", name="habits_direction_valid"),
        CheckConstraint(
            "target_value > 0 AND target_value <= 1000000",
            name="habits_target_value_valid",
        ),
        CheckConstraint(
            "increment_step > 0 AND increment_step <= 1000000",
            name="habits_increment_step_valid",
        ),
        CheckConstraint(
            "goal_period IN ('daily', 'weekly', 'monthly', 'yearly')",
            name="habits_goal_period_valid",
        ),
        CheckConstraint(
            "frequency_type IN ("
            "'every_day', 'specific_weekdays', 'days_per_week', 'custom_interval'"
            ")",
            name="habits_frequency_type_valid",
        ),
        CheckConstraint(
            "schedule_days_per_week IS NULL OR (schedule_days_per_week BETWEEN 1 AND 7)",
            name="habits_days_per_week_valid",
        ),
        CheckConstraint(
            "custom_interval_days IS NULL OR (custom_interval_days BETWEEN 2 AND 365)",
            name="habits_custom_interval_valid",
        ),
        Index("ix_habits_user_archived_order", "user_id", "archived_at", "sort_order"),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("habit_categories.id", ondelete="SET NULL"),
        nullable=True,
        default=None,
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="check")
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="lavender")
    tracking_type: Mapped[str] = mapped_column(String(16), nullable=False, default="binary")
    goal_direction: Mapped[str] = mapped_column(String(16), nullable=False, default="positive")
    target_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("1.00"),
    )
    unit: Mapped[str] = mapped_column(String(20), nullable=False, default="lần")
    increment_step: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("1.00"),
    )
    goal_period: Mapped[str] = mapped_column(String(16), nullable=False, default="daily")
    frequency_type: Mapped[str] = mapped_column(String(24), nullable=False, default="every_day")
    schedule_weekdays: Mapped[list[int] | None] = mapped_column(
        _INT_ARRAY_TYPE,
        nullable=True,
        default=None,
    )
    schedule_days_per_week: Mapped[int | None] = mapped_column(
        SmallInteger,
        nullable=True,
        default=None,
    )
    custom_interval_days: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        default=None,
    )
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    archived_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        default=None,
    )
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class HabitReminder(UUIDPrimaryKeyMixin, Base):
    """Scheduled reminder time(s) attached 1:N to a habit."""

    __tablename__ = "habit_reminders"
    __table_args__ = (
        Index("ix_habit_reminders_habit_id", "habit_id"),
        Index(
            "ix_habit_reminders_active_time",
            "reminder_time",
            postgresql_where=text("enabled = true"),
        ),
    )

    habit_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    reminder_time: Mapped[time] = mapped_column(Time, nullable=False)
    weekdays: Mapped[list[int]] = mapped_column(_INT_ARRAY_TYPE, nullable=False)
    enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)


class HabitEntry(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Append-oriented activity log entry for habit tracking (FR-04)."""

    __tablename__ = "habit_entries"
    __table_args__ = (
        CheckConstraint(
            "(status = 'skipped' AND amount = 0) "
            "OR (status = 'logged' AND amount > 0 AND amount <= 1000000)",
            name="habit_entries_amount_status_valid",
        ),
        CheckConstraint("status IN ('logged', 'skipped')", name="habit_entries_status_valid"),
        CheckConstraint(
            "source IN ('quick', 'manual', 'timer')",
            name="habit_entries_source_valid",
        ),
        Index("ix_habit_entries_user_date", "user_id", "entry_date"),
        Index("ix_habit_entries_habit_date", "habit_id", "entry_date"),
        Index(
            "uq_habit_entries_binary_day",
            "habit_id",
            "entry_date",
            unique=True,
            sqlite_where=text("is_binary_habit = 1 AND status = 'logged'"),
            postgresql_where=text("is_binary_habit = true AND status = 'logged'"),
        ),
        Index(
            "uq_habit_entries_skipped_day",
            "habit_id",
            "entry_date",
            unique=True,
            sqlite_where=text("status = 'skipped'"),
            postgresql_where=text("status = 'skipped'"),
        ),
        Index(
            "uq_habit_entries_idempotency",
            "user_id",
            "idempotency_key",
            unique=True,
            sqlite_where=text("idempotency_key IS NOT NULL"),
            postgresql_where=text("idempotency_key IS NOT NULL"),
        ),
    )

    habit_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    entry_date: Mapped[date] = mapped_column(Date, nullable=False)
    logged_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(UTC),
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    status: Mapped[str] = mapped_column(String(16), nullable=False, default="logged")
    source: Mapped[str] = mapped_column(String(16), nullable=False, default="quick")
    is_binary_habit: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    idempotency_key: Mapped[str | None] = mapped_column(String(64), nullable=True, default=None)
    note: Mapped[str | None] = mapped_column(Text, nullable=True, default=None)
