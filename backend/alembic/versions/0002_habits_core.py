"""Create habit_categories, habits, and habit_reminders tables.

Revision ID: 0002_habits_core
Revises: 0001_auth_and_preferences
Create Date: 2026-12-23
"""
from __future__ import annotations

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0002_habits_core"
down_revision: str | Sequence[str] | None = "0001_auth_and_preferences"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "habit_categories",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=40), nullable=False),
        sa.Column("icon", sa.String(length=40), nullable=False, server_default="sparkles"),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="lavender"),
        sa.Column("is_system", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.CheckConstraint("LENGTH(TRIM(name)) >= 1", name="habit_cat_name_nonempty"),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="fk_habit_categories_user_id_users",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_habit_categories"),
    )
    op.execute(
        "CREATE UNIQUE INDEX uq_habit_categories_user_name "
        "ON habit_categories (user_id, LOWER(name))"
    )
    op.create_index(
        "ix_habit_categories_user_order",
        "habit_categories",
        ["user_id", "sort_order"],
        unique=False,
    )

    op.create_table(
        "habits",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("category_id", postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("icon", sa.String(length=40), nullable=False, server_default="check"),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="lavender"),
        sa.Column("tracking_type", sa.String(length=16), nullable=False, server_default="binary"),
        sa.Column(
            "goal_direction",
            sa.String(length=16),
            nullable=False,
            server_default="positive",
        ),
        sa.Column(
            "target_value",
            sa.Numeric(precision=12, scale=2),
            nullable=False,
            server_default="1.00",
        ),
        sa.Column("unit", sa.String(length=20), nullable=False, server_default="lần"),
        sa.Column(
            "increment_step",
            sa.Numeric(precision=12, scale=2),
            nullable=False,
            server_default="1.00",
        ),
        sa.Column("goal_period", sa.String(length=16), nullable=False, server_default="daily"),
        sa.Column(
            "frequency_type",
            sa.String(length=24),
            nullable=False,
            server_default="every_day",
        ),
        sa.Column("schedule_weekdays", postgresql.ARRAY(sa.SmallInteger()), nullable=True),
        sa.Column("schedule_days_per_week", sa.SmallInteger(), nullable=True),
        sa.Column("custom_interval_days", sa.Integer(), nullable=True),
        sa.Column("start_date", sa.Date(), nullable=False),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("LENGTH(TRIM(name)) >= 1", name="habits_name_nonempty"),
        sa.CheckConstraint(
            "tracking_type IN ('binary', 'count')",
            name="habits_tracking_type_valid",
        ),
        sa.CheckConstraint(
            "goal_direction IN ('positive', 'reduce')",
            name="habits_direction_valid",
        ),
        sa.CheckConstraint(
            "target_value > 0 AND target_value <= 1000000",
            name="habits_target_value_valid",
        ),
        sa.CheckConstraint(
            "increment_step > 0 AND increment_step <= 1000000",
            name="habits_increment_step_valid",
        ),
        sa.CheckConstraint(
            "goal_period IN ('daily', 'weekly', 'monthly', 'yearly')",
            name="habits_goal_period_valid",
        ),
        sa.CheckConstraint(
            "frequency_type IN ('every_day', 'specific_weekdays', 'days_per_week', 'custom_interval')",
            name="habits_frequency_type_valid",
        ),
        sa.CheckConstraint(
            "schedule_days_per_week IS NULL OR (schedule_days_per_week BETWEEN 1 AND 7)",
            name="habits_days_per_week_valid",
        ),
        sa.CheckConstraint(
            "custom_interval_days IS NULL OR (custom_interval_days BETWEEN 2 AND 365)",
            name="habits_custom_interval_valid",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="fk_habits_user_id_users",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["habit_categories.id"],
            name="fk_habits_category_id_habit_categories",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_habits"),
    )
    op.create_index(
        "ix_habits_user_archived_order",
        "habits",
        ["user_id", "archived_at", "sort_order"],
        unique=False,
    )

    op.create_table(
        "habit_reminders",
        sa.Column("id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("habit_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column("reminder_time", sa.Time(), nullable=False),
        sa.Column("weekdays", postgresql.ARRAY(sa.SmallInteger()), nullable=False),
        sa.Column("enabled", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.ForeignKeyConstraint(
            ["habit_id"],
            ["habits.id"],
            name="fk_habit_reminders_habit_id_habits",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name="fk_habit_reminders_user_id_users",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_habit_reminders"),
        sa.UniqueConstraint(
            "habit_id",
            "reminder_time",
            "weekdays",
            name="uq_habit_reminders_unique_slot",
        ),
    )
    op.create_index("ix_habit_reminders_habit_id", "habit_reminders", ["habit_id"], unique=False)
    op.execute(
        "CREATE INDEX ix_habit_reminders_active_time "
        "ON habit_reminders (reminder_time) WHERE enabled = true"
    )


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_habit_reminders_active_time")
    op.drop_index("ix_habit_reminders_habit_id", table_name="habit_reminders")
    op.drop_table("habit_reminders")
    op.drop_index("ix_habits_user_archived_order", table_name="habits")
    op.drop_table("habits")
    op.drop_index("ix_habit_categories_user_order", table_name="habit_categories")
    op.execute("DROP INDEX IF EXISTS uq_habit_categories_user_name")
    op.drop_table("habit_categories")
