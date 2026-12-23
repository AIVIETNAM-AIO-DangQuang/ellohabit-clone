"""Create habit_entries table with duplicate-prevention partial unique indexes.

Revision ID: 0003_habit_entries
Revises: 0002_habits_core
Create Date: 2026-12-23
"""
from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0003_habit_entries"
down_revision: str | Sequence[str] | None = "0002_habits_core"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "habit_entries",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("habit_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("entry_date", sa.Date(), nullable=False),
        sa.Column("logged_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("amount", sa.Numeric(precision=12, scale=2), nullable=False),
        sa.Column("status", sa.String(length=16), nullable=False, server_default="logged"),
        sa.Column("source", sa.String(length=16), nullable=False, server_default="quick"),
        sa.Column("is_binary_habit", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("idempotency_key", sa.String(length=64), nullable=True),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "(status = 'skipped' AND amount = 0) OR "
            "(status = 'logged' AND amount > 0 AND amount <= 1000000)",
            name="habit_entries_amount_status_valid",
        ),
        sa.CheckConstraint("status IN ('logged', 'skipped')", name="habit_entries_status_valid"),
        sa.CheckConstraint(
            "source IN ('quick', 'manual', 'timer')",
            name="habit_entries_source_valid",
        ),
        sa.ForeignKeyConstraint(
            ["habit_id"],
            ["habits.id"],
            name="fk_habit_entries_habit_id_habits",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="fk_habit_entries_user_id_users",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_habit_entries"),
    )
    op.create_index(
        "ix_habit_entries_user_date",
        "habit_entries",
        ["user_id", sa.text("entry_date DESC")],
        unique=False,
    )
    op.create_index(
        "ix_habit_entries_habit_date",
        "habit_entries",
        ["habit_id", sa.text("entry_date DESC")],
        unique=False,
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_habit_entries_binary_day "
        "ON habit_entries (habit_id, entry_date) "
        "WHERE is_binary_habit = true AND status = 'logged'"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_habit_entries_skipped_day "
        "ON habit_entries (habit_id, entry_date) "
        "WHERE status = 'skipped'"
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_habit_entries_idempotency "
        "ON habit_entries (user_id, idempotency_key) "
        "WHERE idempotency_key IS NOT NULL"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS uq_habit_entries_idempotency")
    op.execute("DROP INDEX IF EXISTS uq_habit_entries_skipped_day")
    op.execute("DROP INDEX IF EXISTS uq_habit_entries_binary_day")
    op.drop_index("ix_habit_entries_habit_date", table_name="habit_entries")
    op.drop_index("ix_habit_entries_user_date", table_name="habit_entries")
    op.drop_table("habit_entries")
