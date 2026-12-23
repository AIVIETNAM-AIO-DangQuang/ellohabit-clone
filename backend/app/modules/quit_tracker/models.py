from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import (
    Boolean,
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


class QuitTracker(Base):
    """Quit habit/behavior tracker measuring live abstinence duration & milestones (FR-11)."""

    __tablename__ = "quit_trackers"
    __table_args__ = (
        CheckConstraint("longest_streak_sec >= 0", name="quit_trackers_longest_non_neg"),
        Index("ix_quit_trackers_user_archived", "user_id", "archived_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    icon: Mapped[str] = mapped_column(String(40), nullable=False, default="ban")
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="coral")
    quit_start_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    milestone_notifications_enabled: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
    )
    longest_streak_sec: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    archived_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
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


class QuitRelapse(Base):
    """Immutable historical record of a relapse preserving the previous abstinence streak."""

    __tablename__ = "quit_relapses"
    __table_args__ = (
        CheckConstraint("streak_duration_sec >= 0", name="quit_relapses_duration_non_neg"),
        CheckConstraint("relapsed_at >= previous_start_at", name="quit_relapses_time_order"),
        Index("ix_quit_relapses_tracker_time", "quit_tracker_id", "relapsed_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    quit_tracker_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("quit_trackers.id", ondelete="CASCADE"),
        nullable=False,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    previous_start_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    relapsed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    streak_duration_sec: Mapped[int] = mapped_column(Integer, nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
