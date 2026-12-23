from __future__ import annotations

import uuid
from datetime import UTC, date, datetime
from typing import Any, cast

from sqlalchemy import CursorResult, and_, delete, desc, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.tasks.models import Task, TaskList, TaskRecurrence


class TaskRepository:
    """User-scoped async repository for TaskList, TaskRecurrence, and Task entities."""

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # ---------------- Task Lists ----------------

    async def list_task_lists(self, user_id: uuid.UUID) -> list[TaskList]:
        res = await self._session.execute(
            select(TaskList)
            .where(TaskList.user_id == user_id)
            .order_by(TaskList.is_default.desc(), TaskList.sort_order.asc(), TaskList.name.asc())
        )
        return list(res.scalars().all())

    async def count_pending_tasks_by_list(self, user_id: uuid.UUID) -> dict[uuid.UUID, int]:
        res = await self._session.execute(
            select(Task.task_list_id, func.count(Task.id))
            .where(Task.user_id == user_id, Task.status == "pending")
            .group_by(Task.task_list_id)
        )
        return {row[0]: int(row[1]) for row in res.all()}

    async def ensure_default_list(self, user_id: uuid.UUID) -> TaskList:
        res = await self._session.execute(
            select(TaskList).where(TaskList.user_id == user_id, TaskList.is_default.is_(True))
        )
        existing = res.scalar_one_or_none()
        if existing is not None:
            return existing
        default_list = TaskList(
            user_id=user_id,
            name="Mặc định",
            icon="list-todo",
            color="indigo",
            is_default=True,
            sort_order=0,
        )
        self._session.add(default_list)
        await self._session.flush()
        return default_list

    async def get_task_list(
        self,
        *,
        user_id: uuid.UUID,
        list_id: uuid.UUID,
    ) -> TaskList | None:
        res = await self._session.execute(
            select(TaskList).where(TaskList.id == list_id, TaskList.user_id == user_id)
        )
        return res.scalar_one_or_none()

    async def get_task_list_by_name(
        self,
        *,
        user_id: uuid.UUID,
        name: str,
    ) -> TaskList | None:
        res = await self._session.execute(
            select(TaskList).where(
                TaskList.user_id == user_id,
                func.lower(TaskList.name) == name.strip().lower(),
            )
        )
        return res.scalar_one_or_none()

    async def create_task_list(
        self,
        *,
        user_id: uuid.UUID,
        name: str,
        icon: str,
        color: str,
    ) -> TaskList:
        tl = TaskList(
            user_id=user_id,
            name=name.strip(),
            icon=icon,
            color=color,
            is_default=False,
            sort_order=100,
        )
        self._session.add(tl)
        await self._session.flush()
        return tl

    async def reassign_tasks_and_delete_list(
        self,
        *,
        user_id: uuid.UUID,
        list_id: uuid.UUID,
        default_list_id: uuid.UUID,
    ) -> bool:
        await self._session.execute(
            update(Task)
            .where(Task.user_id == user_id, Task.task_list_id == list_id)
            .values(task_list_id=default_list_id)
        )
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(TaskList).where(
                    TaskList.id == list_id,
                    TaskList.user_id == user_id,
                    TaskList.is_default.is_(False),
                )
            ),
        )
        return (res.rowcount or 0) > 0

    # ---------------- Recurrences ----------------

    async def create_recurrence(self, rule: TaskRecurrence) -> TaskRecurrence:
        self._session.add(rule)
        await self._session.flush()
        return rule

    async def get_recurrence(
        self,
        *,
        user_id: uuid.UUID,
        recurrence_id: uuid.UUID,
    ) -> TaskRecurrence | None:
        res = await self._session.execute(
            select(TaskRecurrence).where(
                TaskRecurrence.id == recurrence_id,
                TaskRecurrence.user_id == user_id,
            )
        )
        return res.scalar_one_or_none()

    async def list_recurrences_by_ids(
        self,
        *,
        user_id: uuid.UUID,
        recurrence_ids: list[uuid.UUID],
    ) -> dict[uuid.UUID, TaskRecurrence]:
        if not recurrence_ids:
            return {}
        res = await self._session.execute(
            select(TaskRecurrence).where(
                TaskRecurrence.user_id == user_id,
                TaskRecurrence.id.in_(recurrence_ids),
            )
        )
        return {r.id: r for r in res.scalars().all()}

    async def list_active_recurrences(self, user_id: uuid.UUID) -> list[TaskRecurrence]:
        res = await self._session.execute(
            select(TaskRecurrence).where(
                TaskRecurrence.user_id == user_id,
                TaskRecurrence.is_active.is_(True),
            )
        )
        return list(res.scalars().all())

    async def list_tasks_by_recurrence_ids(
        self,
        *,
        user_id: uuid.UUID,
        recurrence_ids: list[uuid.UUID],
    ) -> list[Task]:
        if not recurrence_ids:
            return []
        res = await self._session.execute(
            select(Task)
            .where(Task.user_id == user_id, Task.recurrence_id.in_(recurrence_ids))
            .order_by(Task.occurrence_date.desc().nullslast(), Task.created_at.desc())
        )
        return list(res.scalars().all())

    async def get_task_by_recurrence_and_date(
        self,
        *,
        user_id: uuid.UUID,
        recurrence_id: uuid.UUID,
        occurrence_date: date,
    ) -> Task | None:
        res = await self._session.execute(
            select(Task).where(
                Task.user_id == user_id,
                Task.recurrence_id == recurrence_id,
                Task.occurrence_date == occurrence_date,
            )
        )
        return res.scalar_one_or_none()

    async def delete_future_pending_occurrences(
        self,
        *,
        user_id: uuid.UUID,
        recurrence_id: uuid.UUID,
        from_date: date,
    ) -> None:
        await self._session.execute(
            delete(Task).where(
                Task.user_id == user_id,
                Task.recurrence_id == recurrence_id,
                Task.status == "pending",
                Task.occurrence_date >= from_date,
            )
        )

    # ---------------- Tasks ----------------

    async def list_tasks_paginated(
        self,
        *,
        user_id: uuid.UUID,
        task_list_id: uuid.UUID | None = None,
        status: str | None = None,
        priority: str | None = None,
        category: str | None = None,
        due_date: date | None = None,
        due_before: date | None = None,
        due_after: date | None = None,
        search: str | None = None,
        limit: int = 50,
        offset: int = 0,
    ) -> list[Task]:
        conditions = [Task.user_id == user_id]
        if task_list_id is not None:
            conditions.append(Task.task_list_id == task_list_id)
        if status is not None and status != "all":
            conditions.append(Task.status == status)
        if priority is not None:
            conditions.append(Task.priority == priority)
        if category is not None and category.strip():
            conditions.append(func.lower(Task.category) == category.strip().lower())
        if due_date is not None:
            conditions.append(
                or_(
                    Task.due_date == due_date,
                    and_(
                        Task.due_date <= due_date,
                        Task.end_date.is_not(None),
                        Task.end_date >= due_date,
                    ),
                )
            )
        if due_before is not None:
            conditions.append(Task.due_date <= due_before)
        if due_after is not None:
            conditions.append(Task.due_date >= due_after)
        if search is not None and search.strip():
            pattern = f"%{search.strip().lower()}%"
            conditions.append(
                or_(
                    func.lower(Task.title).like(pattern),
                    func.lower(func.coalesce(Task.description, "")).like(pattern),
                    func.lower(func.coalesce(Task.category, "")).like(pattern),
                )
            )
        res = await self._session.execute(
            select(Task)
            .where(and_(*conditions))
            .order_by(
                Task.status.asc(),
                Task.due_date.asc().nullslast(),
                Task.due_time.asc().nullslast(),
                Task.created_at.desc(),
            )
            .limit(limit + 1)
            .offset(offset)
        )
        return list(res.scalars().all())

    async def list_tasks_overlapping_window(
        self,
        *,
        user_id: uuid.UUID,
        window_start: date,
        window_end: date,
    ) -> list[Task]:
        """Fetch tasks whose due_date or [due_date, end_date] span overlaps the window."""
        res = await self._session.execute(
            select(Task)
            .where(
                Task.user_id == user_id,
                Task.due_date.is_not(None),
                Task.due_date <= window_end,
                or_(
                    and_(Task.end_date.is_(None), Task.due_date >= window_start),
                    and_(Task.end_date.is_not(None), Task.end_date >= window_start),
                ),
            )
            .order_by(
                Task.due_date.asc(),
                Task.due_time.asc().nullslast(),
                Task.created_at.asc(),
            )
        )
        return list(res.scalars().all())

    async def list_tasks_for_dashboard_window(
        self,
        *,
        user_id: uuid.UUID,
        window_start: date,
        window_end: date,
        today_local: date,
        task_list_id: uuid.UUID | None = None,
    ) -> list[Task]:
        """Fetch tasks relevant to a 7-day weekly window + overdue pending tasks in 1 query."""
        conditions = [
            Task.user_id == user_id,
            or_(
                and_(Task.due_date >= window_start, Task.due_date <= window_end),
                and_(
                    Task.due_date <= window_end,
                    Task.end_date.is_not(None),
                    Task.end_date >= window_start,
                ),
                and_(Task.due_date < today_local, Task.status == "pending"),
            ),
        ]
        if task_list_id is not None:
            conditions.append(Task.task_list_id == task_list_id)
        res = await self._session.execute(
            select(Task)
            .where(and_(*conditions))
            .order_by(
                Task.status.asc(),
                Task.due_date.asc().nullslast(),
                Task.due_time.asc().nullslast(),
                Task.created_at.desc(),
            )
        )
        return list(res.scalars().all())

    async def list_recent_completed_tasks(
        self,
        *,
        user_id: uuid.UUID,
        limit: int = 10,
    ) -> list[Task]:
        res = await self._session.execute(
            select(Task)
            .where(Task.user_id == user_id, Task.completed_at.is_not(None))
            .order_by(desc(Task.completed_at))
            .limit(limit)
        )
        return list(res.scalars().all())

    async def get_task(self, *, user_id: uuid.UUID, task_id: uuid.UUID) -> Task | None:
        res = await self._session.execute(
            select(Task).where(Task.id == task_id, Task.user_id == user_id)
        )
        return res.scalar_one_or_none()

    async def create_task(self, task: Task) -> Task:
        self._session.add(task)
        await self._session.flush()
        return task

    async def delete_task(self, *, user_id: uuid.UUID, task_id: uuid.UUID) -> bool:
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(Task).where(Task.id == task_id, Task.user_id == user_id)
            ),
        )
        return (res.rowcount or 0) > 0

    async def touch_task(self, task: Task) -> None:
        task.updated_at = datetime.now(UTC)
        await self._session.flush()
