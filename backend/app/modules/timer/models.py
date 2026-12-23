from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import (
    JSON,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class TimerSession(Base):
    """Completed stopwatch or countdown timer session optionally linked to a habit (FR-10)."""

    __tablename__ = "timer_sessions"
    __table_args__ = (
        CheckConstraint("mode IN ('stopwatch', 'countdown')", name="timer_sessions_mode_valid"),
        CheckConstraint("elapsed_sec >= 1", name="timer_sessions_elapsed_positive"),
        Index("ix_timer_sessions_user_started", "user_id", "started_at"),
        Index("ix_timer_sessions_habit_started", "focus_habit_id", "started_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    focus_habit_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("habits.id", ondelete="SET NULL"),
        nullable=True,
    )
    habit_name_snapshot: Mapped[str | None] = mapped_column(String(80), nullable=True)
    habit_entry_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("habit_entries.id", ondelete="SET NULL"),
        nullable=True,
    )
    mode: Mapped[str] = mapped_column(String(16), nullable=False)
    target_duration_sec: Mapped[int | None] = mapped_column(Integer, nullable=True)
    elapsed_sec: Mapped[int] = mapped_column(Integer, nullable=False)
    events_json: Mapped[list[dict[str, object]]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    ended_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
