from __future__ import annotations

import uuid
from datetime import UTC, datetime
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class JournalEntry(Base):
    """Personal rich-text journal entry with sanitized HTML and extracted plain text (FR-09)."""

    __tablename__ = "journal_entries"
    __table_args__ = (
        Index("ix_journal_entries_user_entry_at", "user_id", "entry_at"),
        Index(
            "ix_journal_entries_user_bookmarked",
            "user_id",
            "is_bookmarked",
            "entry_at",
            postgresql_where=text("is_bookmarked = true"),
            sqlite_where=text("is_bookmarked = 1"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    title: Mapped[str | None] = mapped_column(String(120), nullable=True)
    content_html: Mapped[str] = mapped_column(Text, nullable=False)
    content_plain: Mapped[str] = mapped_column(Text, nullable=False)
    entry_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        nullable=False,
    )
    is_bookmarked: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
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


class JournalEntryHabit(Base):
    """Link between a journal entry and a habit, preserving name/color snapshot on habit delete."""

    __tablename__ = "journal_entry_habits"
    __table_args__ = (
        Index("ix_journal_entry_habits_entry", "journal_entry_id"),
        Index("ix_journal_entry_habits_habit", "habit_id"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    journal_entry_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("journal_entries.id", ondelete="CASCADE"),
        nullable=False,
    )
    habit_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("habits.id", ondelete="SET NULL"),
        nullable=True,
    )
    habit_name_snapshot: Mapped[str] = mapped_column(String(80), nullable=False)
    habit_color_snapshot: Mapped[str] = mapped_column(String(32), nullable=False)
    amount_snapshot: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    unit_snapshot: Mapped[str | None] = mapped_column(String(24), nullable=True)


class JournalLabel(Base):
    """User-owned journal label."""

    __tablename__ = "journal_labels"
    __table_args__ = (
        Index("uq_journal_labels_user_lower_name", "user_id", text("LOWER(name)"), unique=True),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )
    name: Mapped[str] = mapped_column(String(40), nullable=False)
    color: Mapped[str] = mapped_column(String(32), nullable=False, default="lavender")


class JournalEntryLabel(Base):
    """Many-to-many join between journal entries and labels."""

    __tablename__ = "journal_entry_labels"

    journal_entry_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("journal_entries.id", ondelete="CASCADE"),
        primary_key=True,
    )
    label_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("journal_labels.id", ondelete="CASCADE"),
        primary_key=True,
    )
