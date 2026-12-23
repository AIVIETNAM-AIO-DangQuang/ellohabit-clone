from __future__ import annotations

import uuid
from datetime import UTC, date, datetime

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, ForeignKey, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class UserPreference(Base):
    """1:1 user personalization settings (theme, week start, IANA timezone, notifications)."""

    __tablename__ = "user_preferences"
    __table_args__ = (
        CheckConstraint("theme IN ('system', 'light', 'dark')", name="user_pref_theme_valid"),
        CheckConstraint(
            "week_starts_on IN ('monday', 'sunday')",
            name="user_pref_week_start_valid",
        ),
        CheckConstraint(
            "default_timer_mode IN ('stopwatch', 'countdown')",
            name="user_pref_timer_mode_valid",
        ),
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )
    theme: Mapped[str] = mapped_column(String(16), nullable=False, default="system")
    week_starts_on: Mapped[str] = mapped_column(String(16), nullable=False, default="monday")
    timezone: Mapped[str] = mapped_column(String(64), nullable=False, default="UTC")
    timezone_grace_until_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
        default=None,
    )
    default_timer_mode: Mapped[str] = mapped_column(
        String(16),
        nullable=False,
        default="countdown",
    )
    notifications_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    habit_reminders_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    quit_milestones_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    timer_alerts_enabled: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
    )
