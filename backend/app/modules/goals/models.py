from __future__ import annotations

import uuid
from datetime import UTC, date, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Goal(Base):
    """Period-based goal (daily/weekly/monthly/yearly) linked to a habit or standalone (FR-05)."""

    __tablename__ = "goals"
    __table_args__ = (
        CheckConstraint(
            "period IN ('daily', 'weekly', 'monthly', 'yearly')",
            name="goals_period_valid",
        ),
        CheckConstraint(
            "direction IN ('positive', 'reduce')",
            name="goals_direction_valid",
        ),
        CheckConstraint(
            "target_value > 0 AND target_value <= 10000000",
            name="goals_target_value_valid",
        ),
        CheckConstraint(
            "current_value >= 0 AND current_value <= 10000000",
            name="goals_current_value_valid",
        ),
        Index("ix_goals_user_active_period", "user_id", "is_active", "period"),
        Index("ix_goals_habit_effective", "habit_id", "effective_from"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    habit_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("habits.id", ondelete="CASCADE"),
        nullable=True,
    )
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    period: Mapped[str] = mapped_column(String(16), nullable=False, default="monthly")
    direction: Mapped[str] = mapped_column(String(16), nullable=False, default="positive")
    target_value: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    current_value: Mapped[Decimal] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        default=Decimal("0"),
    )
    unit: Mapped[str] = mapped_column(String(24), nullable=False, default="lần")
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="lavender")
    effective_from: Mapped[date] = mapped_column(Date, nullable=False)
    effective_to: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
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
