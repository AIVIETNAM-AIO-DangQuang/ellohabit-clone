"""Create task_lists and tasks core tables for Dashboard & Task Management."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0004_tasks_core"
down_revision = "0003_habit_entries"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "task_lists",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("name", sa.String(length=60), nullable=False),
        sa.Column("icon", sa.String(length=40), nullable=False, server_default="list-todo"),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="indigo"),
        sa.Column("is_default", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_task_lists_user_id", "task_lists", ["user_id"])
    op.create_index(
        "uq_task_lists_user_lower_name",
        "task_lists",
        ["user_id", sa.text("LOWER(name)")],
        unique=True,
    )
    op.create_index(
        "uq_task_lists_default",
        "task_lists",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("is_default = true"),
    )

    op.create_table(
        "tasks",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "task_list_id",
            sa.Uuid(),
            sa.ForeignKey("task_lists.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("title", sa.String(length=160), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("category", sa.String(length=40), nullable=True),
        sa.Column("color", sa.String(length=32), nullable=False, server_default="indigo"),
        sa.Column("priority", sa.String(length=16), nullable=False, server_default="none"),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("due_time", sa.Time(), nullable=True),
        sa.Column("end_time", sa.Time(), nullable=True),
        sa.Column("status", sa.String(length=16), nullable=False, server_default="pending"),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "priority IN ('none', 'low', 'medium', 'high')",
            name="tasks_priority_valid",
        ),
        sa.CheckConstraint(
            "status IN ('pending', 'completed', 'wont_do')",
            name="tasks_status_valid",
        ),
        sa.CheckConstraint(
            "end_time IS NULL OR (due_time IS NOT NULL AND end_time > due_time)",
            name="tasks_end_time_after_due_time",
        ),
    )
    op.create_index("ix_tasks_user_due_status", "tasks", ["user_id", "due_date", "status"])
    op.create_index(
        "ix_tasks_user_list_status",
        "tasks",
        ["user_id", "task_list_id", "status", "sort_order"],
    )


def downgrade() -> None:
    op.drop_index("ix_tasks_user_list_status", table_name="tasks")
    op.drop_index("ix_tasks_user_due_status", table_name="tasks")
    op.drop_table("tasks")
    op.drop_index("uq_task_lists_default", table_name="task_lists")
    op.drop_index("uq_task_lists_user_lower_name", table_name="task_lists")
    op.drop_index("ix_task_lists_user_id", table_name="task_lists")
    op.drop_table("task_lists")
