"""Add task_recurrences table, recurrence linkage, and multi-day end_date on tasks."""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0005_task_recurrences"
down_revision = "0004_tasks_core"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "task_recurrences",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("recurrence_type", sa.String(length=24), nullable=False),
        sa.Column("interval_value", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("weekdays", postgresql.ARRAY(sa.SmallInteger()), nullable=True),
        sa.Column("day_of_month", sa.SmallInteger(), nullable=True),
        sa.Column("end_type", sa.String(length=16), nullable=False, server_default="never"),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("max_occurrences", sa.Integer(), nullable=True),
        sa.Column("occurrences_generated", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("anchor_date", sa.Date(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint(
            "recurrence_type IN ("
            "'daily', 'weekly', 'monthly', 'yearly', 'custom_interval', 'custom_weekdays'"
            ")",
            name="task_recurrences_type_valid",
        ),
        sa.CheckConstraint(
            "interval_value >= 1 AND interval_value <= 365",
            name="task_recurrences_interval_valid",
        ),
        sa.CheckConstraint(
            "day_of_month IS NULL OR (day_of_month >= 1 AND day_of_month <= 31)",
            name="task_recurrences_dom_valid",
        ),
        sa.CheckConstraint(
            "end_type IN ('never', 'on_date', 'after_count')",
            name="task_recurrences_end_type_valid",
        ),
    )
    op.create_index(
        "ix_task_recurrences_user_active",
        "task_recurrences",
        ["user_id", "is_active"],
    )

    op.add_column("tasks", sa.Column("recurrence_id", sa.Uuid(), nullable=True))
    op.add_column("tasks", sa.Column("end_date", sa.Date(), nullable=True))
    op.add_column("tasks", sa.Column("occurrence_date", sa.Date(), nullable=True))
    op.create_foreign_key(
        "fk_tasks_recurrence_id_task_recurrences",
        "tasks",
        "task_recurrences",
        ["recurrence_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_check_constraint(
        "tasks_end_date_after_due_date",
        "tasks",
        "end_date IS NULL OR (due_date IS NOT NULL AND end_date >= due_date)",
    )
    op.create_index("ix_tasks_recurrence_id", "tasks", ["recurrence_id"])
    op.create_index(
        "uq_tasks_recurrence_occurrence",
        "tasks",
        ["recurrence_id", "occurrence_date"],
        unique=True,
        postgresql_where=sa.text("recurrence_id IS NOT NULL AND occurrence_date IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index("uq_tasks_recurrence_occurrence", table_name="tasks")
    op.drop_index("ix_tasks_recurrence_id", table_name="tasks")
    op.drop_constraint("tasks_end_date_after_due_date", "tasks", type_="check")
    op.drop_constraint("fk_tasks_recurrence_id_task_recurrences", "tasks", type_="foreignkey")
    op.drop_column("tasks", "occurrence_date")
    op.drop_column("tasks", "end_date")
    op.drop_column("tasks", "recurrence_id")
    op.drop_index("ix_task_recurrences_user_active", table_name="task_recurrences")
    op.drop_table("task_recurrences")
