"""Create goals, journal, timer_sessions, quit_trackers, quit_relapses, and notifications tables."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0006_advanced_modules"
down_revision = "0005_task_recurrences"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # 1. Goals
    op.create_table(
        "goals",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("habit_id", sa.Uuid(), sa.ForeignKey("habits.id", ondelete="CASCADE"), nullable=True),
        sa.Column("title", sa.String(length=120), nullable=False),
        sa.Column("period", sa.String(length=16), nullable=False, server_default="monthly"),
        sa.Column("direction", sa.String(length=16), nullable=False, server_default="positive"),
        sa.Column("target_value", sa.Numeric(12, 2), nullable=False),
        sa.Column("current_value", sa.Numeric(12, 2), nullable=False, server_default="0"),
        sa.Column("unit", sa.String(length=24), nullable=False, server_default="lần"),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="lavender"),
        sa.Column("effective_from", sa.Date(), nullable=False),
        sa.Column("effective_to", sa.Date(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("period IN ('daily', 'weekly', 'monthly', 'yearly')", name="goals_period_valid"),
        sa.CheckConstraint("direction IN ('positive', 'reduce')", name="goals_direction_valid"),
        sa.CheckConstraint("target_value > 0 AND target_value <= 10000000", name="goals_target_value_valid"),
        sa.CheckConstraint("current_value >= 0 AND current_value <= 10000000", name="goals_current_value_valid"),
    )
    op.create_index("ix_goals_user_active_period", "goals", ["user_id", "is_active", "period"])
    op.create_index("ix_goals_habit_effective", "goals", ["habit_id", "effective_from"])

    # 2. Journal
    op.create_table(
        "journal_entries",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(length=120), nullable=True),
        sa.Column("content_html", sa.Text(), nullable=False),
        sa.Column("content_plain", sa.Text(), nullable=False),
        sa.Column("entry_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("is_bookmarked", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_journal_entries_user_entry_at", "journal_entries", ["user_id", "entry_at"])
    op.create_index(
        "ix_journal_entries_user_bookmarked",
        "journal_entries",
        ["user_id", "is_bookmarked", "entry_at"],
        postgresql_where=sa.text("is_bookmarked = true"),
    )
    op.execute(
        "CREATE INDEX ix_journal_entries_fts ON journal_entries "
        "USING GIN (to_tsvector('simple', content_plain));"
    )

    op.create_table(
        "journal_entry_habits",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "journal_entry_id",
            sa.Uuid(),
            sa.ForeignKey("journal_entries.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("habit_id", sa.Uuid(), sa.ForeignKey("habits.id", ondelete="SET NULL"), nullable=True),
        sa.Column("habit_name_snapshot", sa.String(length=80), nullable=False),
        sa.Column("habit_color_snapshot", sa.String(length=32), nullable=False),
        sa.Column("amount_snapshot", sa.Numeric(12, 2), nullable=True),
        sa.Column("unit_snapshot", sa.String(length=24), nullable=True),
    )
    op.create_index("ix_journal_entry_habits_entry", "journal_entry_habits", ["journal_entry_id"])
    op.create_index("ix_journal_entry_habits_habit", "journal_entry_habits", ["habit_id"])

    op.create_table(
        "journal_labels",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=40), nullable=False),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="lavender"),
    )
    op.create_index(
        "uq_journal_labels_user_lower_name",
        "journal_labels",
        ["user_id", sa.text("LOWER(name)")],
        unique=True,
    )

    op.create_table(
        "journal_entry_labels",
        sa.Column(
            "journal_entry_id",
            sa.Uuid(),
            sa.ForeignKey("journal_entries.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "label_id",
            sa.Uuid(),
            sa.ForeignKey("journal_labels.id", ondelete="CASCADE"),
            primary_key=True,
        ),
    )

    # 3. Timer Sessions
    op.create_table(
        "timer_sessions",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("focus_habit_id", sa.Uuid(), sa.ForeignKey("habits.id", ondelete="SET NULL"), nullable=True),
        sa.Column("habit_name_snapshot", sa.String(length=80), nullable=True),
        sa.Column(
            "habit_entry_id",
            sa.Uuid(),
            sa.ForeignKey("habit_entries.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("mode", sa.String(length=16), nullable=False),
        sa.Column("target_duration_sec", sa.Integer(), nullable=True),
        sa.Column("elapsed_sec", sa.Integer(), nullable=False),
        sa.Column("events_json", sa.JSON(), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("mode IN ('stopwatch', 'countdown')", name="timer_sessions_mode_valid"),
        sa.CheckConstraint("elapsed_sec >= 1", name="timer_sessions_elapsed_positive"),
    )
    op.create_index("ix_timer_sessions_user_started", "timer_sessions", ["user_id", "started_at"])
    op.create_index("ix_timer_sessions_habit_started", "timer_sessions", ["focus_habit_id", "started_at"])

    # 4. Quit Trackers & Relapses
    op.create_table(
        "quit_trackers",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("reason", sa.Text(), nullable=True),
        sa.Column("icon", sa.String(length=40), nullable=False, server_default="ban"),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="coral"),
        sa.Column("quit_start_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column(
            "milestone_notifications_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column("longest_streak_sec", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("longest_streak_sec >= 0", name="quit_trackers_longest_non_neg"),
    )
    op.create_index("ix_quit_trackers_user_archived", "quit_trackers", ["user_id", "archived_at"])

    op.create_table(
        "quit_relapses",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "quit_tracker_id",
            sa.Uuid(),
            sa.ForeignKey("quit_trackers.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("previous_start_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("relapsed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("streak_duration_sec", sa.Integer(), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("streak_duration_sec >= 0", name="quit_relapses_duration_non_neg"),
        sa.CheckConstraint("relapsed_at >= previous_start_at", name="quit_relapses_time_order"),
    )
    op.create_index(
        "ix_quit_relapses_tracker_time",
        "quit_relapses",
        ["quit_tracker_id", "relapsed_at"],
    )

    # 5. Notifications
    op.create_table(
        "notifications",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("user_id", sa.Uuid(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("type", sa.String(length=24), nullable=False),
        sa.Column("reference_type", sa.String(length=32), nullable=True),
        sa.Column("reference_id", sa.Uuid(), nullable=True),
        sa.Column("title", sa.String(length=120), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("scheduled_for", sa.DateTime(timezone=True), nullable=True),
        sa.Column("delivered_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("read_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "type IN ('habit_reminder', 'task_reminder', 'quit_milestone', 'timer_complete', 'system')",
            name="notifications_type_valid",
        ),
    )
    op.create_index(
        "ix_notifications_user_read_created",
        "notifications",
        ["user_id", "read_at", "created_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_notifications_user_read_created", table_name="notifications")
    op.drop_table("notifications")
    op.drop_index("ix_quit_relapses_tracker_time", table_name="quit_relapses")
    op.drop_table("quit_relapses")
    op.drop_index("ix_quit_trackers_user_archived", table_name="quit_trackers")
    op.drop_table("quit_trackers")
    op.drop_index("ix_timer_sessions_habit_started", table_name="timer_sessions")
    op.drop_index("ix_timer_sessions_user_started", table_name="timer_sessions")
    op.drop_table("timer_sessions")
    op.drop_table("journal_entry_labels")
    op.drop_index("uq_journal_labels_user_lower_name", table_name="journal_labels")
    op.drop_table("journal_labels")
    op.drop_index("ix_journal_entry_habits_habit", table_name="journal_entry_habits")
    op.drop_index("ix_journal_entry_habits_entry", table_name="journal_entry_habits")
    op.drop_table("journal_entry_habits")
    op.execute("DROP INDEX IF EXISTS ix_journal_entries_fts;")
    op.drop_index("ix_journal_entries_user_bookmarked", table_name="journal_entries")
    op.drop_index("ix_journal_entries_user_entry_at", table_name="journal_entries")
    op.drop_table("journal_entries")
    op.drop_index("ix_goals_habit_effective", table_name="goals")
    op.drop_index("ix_goals_user_active_period", table_name="goals")
    op.drop_table("goals")
