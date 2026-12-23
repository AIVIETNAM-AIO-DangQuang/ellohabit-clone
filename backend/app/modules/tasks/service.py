from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, timedelta
from typing import Literal, cast

from app.core.errors import AppError, ConflictError, NotFoundError, ValidationDomainError
from app.db.uow import UnitOfWork
from app.modules.auth.repository import AuthRepository
from app.modules.tasks.domain.recurrence_engine import (
    RecurrenceEndType,
    RecurrenceRuleSpec,
    RecurrenceType,
    compute_next_occurrence,
)
from app.modules.tasks.models import Task, TaskRecurrence
from app.modules.tasks.repository import TaskRepository
from app.modules.tasks.schemas import (
    TaskCompleteData,
    TaskCreateRequest,
    TaskData,
    TaskListCreateRequest,
    TaskListData,
    TaskListUpdateRequest,
    TaskPriority,
    TaskRecurrenceData,
    TaskRecurrenceScope,
    TaskStatus,
    TaskUpdateRequest,
)
from app.shared.envelopes import PaginationMeta
from app.shared.pagination import decode_cursor, encode_cursor
from app.shared.timezone import today_in_timezone


def to_recurrence_spec(rule: TaskRecurrence) -> RecurrenceRuleSpec:
    return RecurrenceRuleSpec(
        recurrence_type=cast(RecurrenceType, rule.recurrence_type),
        anchor_date=rule.anchor_date,
        interval_value=rule.interval_value,
        weekdays=tuple(rule.weekdays or ()),
        day_of_month=rule.day_of_month,
        end_type=cast(RecurrenceEndType, rule.end_type),
        end_date=rule.end_date,
        max_occurrences=rule.max_occurrences,
        occurrences_generated=rule.occurrences_generated,
        is_active=rule.is_active,
    )


def serialize_task(
    task: Task,
    *,
    today_local: date,
    recurrence: TaskRecurrence | None = None,
) -> TaskData:
    effective_due = task.end_date or task.due_date
    is_overdue = (
        task.status == "pending" and effective_due is not None and effective_due < today_local
    )
    return TaskData(
        id=task.id,
        task_list_id=task.task_list_id,
        recurrence_id=task.recurrence_id,
        title=task.title,
        description=task.description,
        category=task.category,
        color=task.color,
        priority=cast(TaskPriority, task.priority),
        due_date=task.due_date,
        end_date=task.end_date,
        due_time=task.due_time,
        end_time=task.end_time,
        occurrence_date=task.occurrence_date,
        status=cast(TaskStatus, task.status),
        completed_at=task.completed_at,
        sort_order=task.sort_order,
        created_at=task.created_at,
        is_overdue=is_overdue,
        recurrence=TaskRecurrenceData.model_validate(recurrence) if recurrence else None,
    )


class TaskService:
    """Application service for Task Lists, Tasks, and ACID Recurring Task generation."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._repo = TaskRepository(uow.session)
        self._auth_repo = AuthRepository(uow.session)

    async def _today_local(self, user_id: uuid.UUID) -> date:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        return today_in_timezone(prefs.timezone if prefs else "UTC")

    # ---------------- Task Lists ----------------

    async def list_task_lists(self, *, user_id: uuid.UUID) -> list[TaskListData]:
        async with self._uow.transaction():
            await self._repo.ensure_default_list(user_id)
            lists = await self._repo.list_task_lists(user_id)
        counts = await self._repo.count_pending_tasks_by_list(user_id)
        return [
            TaskListData(
                id=item.id,
                name=item.name,
                icon=item.icon,
                color=item.color,
                is_default=item.is_default,
                sort_order=item.sort_order,
                pending_count=counts.get(item.id, 0),
            )
            for item in lists
        ]

    async def create_task_list(
        self,
        *,
        user_id: uuid.UUID,
        payload: TaskListCreateRequest,
    ) -> TaskListData:
        existing = await self._repo.get_task_list_by_name(user_id=user_id, name=payload.name)
        if existing is not None:
            raise ConflictError("Tên danh sách công việc đã tồn tại.", code="DUPLICATE_NAME")
        async with self._uow.transaction():
            await self._repo.ensure_default_list(user_id)
            created = await self._repo.create_task_list(
                user_id=user_id,
                name=payload.name,
                icon=payload.icon,
                color=payload.color,
            )
        return TaskListData(
            id=created.id,
            name=created.name,
            icon=created.icon,
            color=created.color,
            is_default=created.is_default,
            sort_order=created.sort_order,
            pending_count=0,
        )

    async def update_task_list(
        self,
        *,
        user_id: uuid.UUID,
        list_id: uuid.UUID,
        payload: TaskListUpdateRequest,
    ) -> TaskListData:
        tl = await self._repo.get_task_list(user_id=user_id, list_id=list_id)
        if tl is None:
            raise NotFoundError("Không tìm thấy danh sách công việc.")
        if payload.name is not None and payload.name.lower() != tl.name.lower():
            dup = await self._repo.get_task_list_by_name(user_id=user_id, name=payload.name)
            if dup is not None:
                raise ConflictError("Tên danh sách công việc đã tồn tại.", code="DUPLICATE_NAME")
            tl.name = payload.name
        if payload.icon is not None:
            tl.icon = payload.icon
        if payload.color is not None:
            tl.color = payload.color
        async with self._uow.transaction():
            await self._uow.session.flush()
        counts = await self._repo.count_pending_tasks_by_list(user_id)
        return TaskListData(
            id=tl.id,
            name=tl.name,
            icon=tl.icon,
            color=tl.color,
            is_default=tl.is_default,
            sort_order=tl.sort_order,
            pending_count=counts.get(tl.id, 0),
        )

    async def delete_task_list(self, *, user_id: uuid.UUID, list_id: uuid.UUID) -> None:
        tl = await self._repo.get_task_list(user_id=user_id, list_id=list_id)
        if tl is None:
            raise NotFoundError("Không tìm thấy danh sách công việc.")
        if tl.is_default:
            raise AppError(
                status_code=400,
                code="CANNOT_DELETE_DEFAULT_LIST",
                message="Không thể xóa danh sách Mặc định.",
            )
        async with self._uow.transaction():
            default_list = await self._repo.ensure_default_list(user_id)
            await self._repo.reassign_tasks_and_delete_list(
                user_id=user_id,
                list_id=list_id,
                default_list_id=default_list.id,
            )

    # ---------------- Tasks ----------------

    async def list_tasks(
        self,
        *,
        user_id: uuid.UUID,
        task_list_id: uuid.UUID | None = None,
        status: Literal["pending", "completed", "wont_do", "all"] | None = None,
        priority: TaskPriority | None = None,
        category: str | None = None,
        due_date: date | None = None,
        due_before: date | None = None,
        due_after: date | None = None,
        search: str | None = None,
        cursor: str | None = None,
        limit: int = 50,
    ) -> tuple[list[TaskData], PaginationMeta]:
        today_local = await self._today_local(user_id)
        offset = 0
        if cursor is not None:
            offset = int(decode_cursor(cursor).get("offset", 0))

        rows = await self._repo.list_tasks_paginated(
            user_id=user_id,
            task_list_id=task_list_id,
            status=status,
            priority=priority,
            category=category,
            due_date=due_date,
            due_before=due_before,
            due_after=due_after,
            search=search,
            limit=limit,
            offset=offset,
        )
        has_more = len(rows) > limit
        page_rows = rows[:limit]
        rec_ids = [t.recurrence_id for t in page_rows if t.recurrence_id is not None]
        rec_map = await self._repo.list_recurrences_by_ids(
            user_id=user_id,
            recurrence_ids=rec_ids,
        )
        next_cursor = encode_cursor({"offset": offset + limit}) if has_more else None
        return (
            [
                serialize_task(
                    r,
                    today_local=today_local,
                    recurrence=rec_map.get(r.recurrence_id) if r.recurrence_id else None,
                )
                for r in page_rows
            ],
            PaginationMeta(limit=limit, next_cursor=next_cursor, has_more=has_more),
        )

    async def get_task(self, *, user_id: uuid.UUID, task_id: uuid.UUID) -> TaskData:
        task = await self._repo.get_task(user_id=user_id, task_id=task_id)
        if task is None:
            raise NotFoundError("Không tìm thấy công việc.")
        rec = (
            await self._repo.get_recurrence(user_id=user_id, recurrence_id=task.recurrence_id)
            if task.recurrence_id is not None
            else None
        )
        today_local = await self._today_local(user_id)
        return serialize_task(task, today_local=today_local, recurrence=rec)

    async def create_task(
        self,
        *,
        user_id: uuid.UUID,
        payload: TaskCreateRequest,
    ) -> TaskData:
        today_local = await self._today_local(user_id)
        created_rule: TaskRecurrence | None = None

        async with self._uow.transaction():
            if payload.task_list_id is not None:
                chosen_list = await self._repo.get_task_list(
                    user_id=user_id,
                    list_id=payload.task_list_id,
                )
                if chosen_list is None:
                    raise NotFoundError("Không tìm thấy danh sách công việc đã chọn.")
                list_id = chosen_list.id
            else:
                default_list = await self._repo.ensure_default_list(user_id)
                list_id = default_list.id

            if payload.recurrence is not None and payload.due_date is not None:
                rec_in = payload.recurrence
                created_rule = await self._repo.create_recurrence(
                    TaskRecurrence(
                        user_id=user_id,
                        recurrence_type=rec_in.recurrence_type,
                        interval_value=rec_in.interval_value,
                        weekdays=rec_in.weekdays,
                        day_of_month=rec_in.day_of_month or payload.due_date.day,
                        end_type=rec_in.end_type,
                        end_date=rec_in.end_date,
                        max_occurrences=rec_in.max_occurrences,
                        occurrences_generated=1,
                        anchor_date=payload.due_date,
                        is_active=True,
                    )
                )

            task = Task(
                user_id=user_id,
                task_list_id=list_id,
                recurrence_id=created_rule.id if created_rule else None,
                title=payload.title,
                description=payload.description,
                category=payload.category,
                color=payload.color,
                priority=payload.priority,
                due_date=payload.due_date,
                end_date=payload.end_date,
                due_time=payload.due_time,
                end_time=payload.end_time,
                occurrence_date=payload.due_date if created_rule else None,
                status="pending",
            )
            await self._repo.create_task(task)
        return serialize_task(task, today_local=today_local, recurrence=created_rule)

    async def update_task(
        self,
        *,
        user_id: uuid.UUID,
        task_id: uuid.UUID,
        payload: TaskUpdateRequest,
        scope: TaskRecurrenceScope = "this_only",
    ) -> TaskData:
        task = await self._repo.get_task(user_id=user_id, task_id=task_id)
        if task is None:
            raise NotFoundError("Không tìm thấy công việc.")

        fields = payload.model_fields_set
        if "task_list_id" in fields and payload.task_list_id is not None:
            chosen = await self._repo.get_task_list(user_id=user_id, list_id=payload.task_list_id)
            if chosen is None:
                raise NotFoundError("Không tìm thấy danh sách công việc đã chọn.")
            task.task_list_id = chosen.id
        if "title" in fields and payload.title is not None:
            task.title = payload.title
        if "description" in fields:
            task.description = payload.description
        if "category" in fields:
            task.category = payload.category
        if "color" in fields and payload.color is not None:
            task.color = payload.color
        if "priority" in fields and payload.priority is not None:
            task.priority = payload.priority
        if "due_date" in fields:
            task.due_date = payload.due_date
        if "end_date" in fields:
            task.end_date = payload.end_date
        if "due_time" in fields:
            task.due_time = payload.due_time
        if "end_time" in fields:
            task.end_time = payload.end_time
        if "status" in fields and payload.status is not None:
            task.status = payload.status
            task.completed_at = datetime.now(UTC) if payload.status == "completed" else None

        if task.end_date is not None and (task.due_date is None or task.end_date < task.due_date):
            raise ValidationDomainError("Ngày kết thúc không được trước ngày bắt đầu.")
        if task.end_time is not None and (task.due_time is None or task.end_time <= task.due_time):
            raise ValidationDomainError("Giờ kết thúc phải sau giờ bắt đầu.")

        rec: TaskRecurrence | None = None
        async with self._uow.transaction():
            if "recurrence" in fields:
                if payload.recurrence is None:
                    if scope == "this_and_future" and task.recurrence_id is not None:
                        existing_rule = await self._repo.get_recurrence(
                            user_id=user_id,
                            recurrence_id=task.recurrence_id,
                        )
                        if existing_rule is not None:
                            existing_rule.is_active = False
                else:
                    if task.due_date is None:
                        raise ValidationDomainError(
                            "Công việc lặp lại bắt buộc phải có ngày đến hạn."
                        )
                    rec_in = payload.recurrence
                    if task.recurrence_id is not None and scope == "this_and_future":
                        existing_rule = await self._repo.get_recurrence(
                            user_id=user_id,
                            recurrence_id=task.recurrence_id,
                        )
                        if existing_rule is not None:
                            existing_rule.recurrence_type = rec_in.recurrence_type
                            existing_rule.interval_value = rec_in.interval_value
                            existing_rule.weekdays = rec_in.weekdays
                            existing_rule.day_of_month = rec_in.day_of_month or task.due_date.day
                            existing_rule.end_type = rec_in.end_type
                            existing_rule.end_date = rec_in.end_date
                            existing_rule.max_occurrences = rec_in.max_occurrences
                            existing_rule.anchor_date = task.due_date
                            existing_rule.is_active = True
                            rec = existing_rule
                    else:
                        rec = await self._repo.create_recurrence(
                            TaskRecurrence(
                                user_id=user_id,
                                recurrence_type=rec_in.recurrence_type,
                                interval_value=rec_in.interval_value,
                                weekdays=rec_in.weekdays,
                                day_of_month=rec_in.day_of_month or task.due_date.day,
                                end_type=rec_in.end_type,
                                end_date=rec_in.end_date,
                                max_occurrences=rec_in.max_occurrences,
                                occurrences_generated=1,
                                anchor_date=task.due_date,
                                is_active=True,
                            )
                        )
                        task.recurrence_id = rec.id
                        task.occurrence_date = task.due_date

            await self._repo.touch_task(task)
            if rec is None and task.recurrence_id is not None:
                rec = await self._repo.get_recurrence(
                    user_id=user_id,
                    recurrence_id=task.recurrence_id,
                )

        today_local = await self._today_local(user_id)
        return serialize_task(task, today_local=today_local, recurrence=rec)

    async def complete_task(self, *, user_id: uuid.UUID, task_id: uuid.UUID) -> TaskCompleteData:
        """Complete a task and atomically generate the next recurring occurrence if applicable."""
        task = await self._repo.get_task(user_id=user_id, task_id=task_id)
        if task is None:
            raise NotFoundError("Không tìm thấy công việc.")

        today_local = await self._today_local(user_id)
        next_task: Task | None = None
        rule: TaskRecurrence | None = None

        async with self._uow.transaction():
            was_already_completed = task.status == "completed"
            task.status = "completed"
            task.completed_at = task.completed_at or datetime.now(UTC)
            await self._repo.touch_task(task)

            if task.recurrence_id is not None:
                rule = await self._repo.get_recurrence(
                    user_id=user_id,
                    recurrence_id=task.recurrence_id,
                )
                if rule is not None and rule.is_active and not was_already_completed:
                    anchor_after = task.occurrence_date or task.due_date or today_local
                    next_due = compute_next_occurrence(
                        to_recurrence_spec(rule),
                        anchor_after,
                        today_local=today_local,
                    )
                    if next_due is not None:
                        # Prevent duplicate recurring instance on the same occurrence_date
                        existing_next = await self._repo.get_task_by_recurrence_and_date(
                            user_id=user_id,
                            recurrence_id=rule.id,
                            occurrence_date=next_due,
                        )
                        if existing_next is None:
                            span_days = (
                                (task.end_date - task.due_date).days
                                if task.end_date is not None and task.due_date is not None
                                else None
                            )
                            next_end_date = (
                                next_due + timedelta(days=span_days)
                                if span_days is not None
                                else None
                            )
                            next_task = Task(
                                user_id=user_id,
                                task_list_id=task.task_list_id,
                                recurrence_id=rule.id,
                                title=task.title,
                                description=task.description,
                                category=task.category,
                                color=task.color,
                                priority=task.priority,
                                due_date=next_due,
                                end_date=next_end_date,
                                due_time=task.due_time,
                                end_time=task.end_time,
                                occurrence_date=next_due,
                                status="pending",
                                sort_order=task.sort_order,
                            )
                            await self._repo.create_task(next_task)
                            rule.occurrences_generated += 1
                            await self._uow.session.flush()
                        else:
                            next_task = existing_next

        return TaskCompleteData(
            task=serialize_task(task, today_local=today_local, recurrence=rule),
            next_task=(
                serialize_task(next_task, today_local=today_local, recurrence=rule)
                if next_task is not None
                else None
            ),
        )

    async def reopen_task(self, *, user_id: uuid.UUID, task_id: uuid.UUID) -> TaskData:
        task = await self._repo.get_task(user_id=user_id, task_id=task_id)
        if task is None:
            raise NotFoundError("Không tìm thấy công việc.")
        async with self._uow.transaction():
            task.status = "pending"
            task.completed_at = None
            await self._repo.touch_task(task)
        rec = (
            await self._repo.get_recurrence(user_id=user_id, recurrence_id=task.recurrence_id)
            if task.recurrence_id is not None
            else None
        )
        today_local = await self._today_local(user_id)
        return serialize_task(task, today_local=today_local, recurrence=rec)

    async def delete_task(
        self,
        *,
        user_id: uuid.UUID,
        task_id: uuid.UUID,
        scope: TaskRecurrenceScope = "this_only",
    ) -> None:
        task = await self._repo.get_task(user_id=user_id, task_id=task_id)
        if task is None:
            raise NotFoundError("Không tìm thấy công việc.")

        async with self._uow.transaction():
            if scope == "this_and_future" and task.recurrence_id is not None:
                rule = await self._repo.get_recurrence(
                    user_id=user_id,
                    recurrence_id=task.recurrence_id,
                )
                if rule is not None:
                    rule.is_active = False
                pivot = task.occurrence_date or task.due_date
                if pivot is not None:
                    await self._repo.delete_future_pending_occurrences(
                        user_id=user_id,
                        recurrence_id=task.recurrence_id,
                        from_date=pivot,
                    )
            await self._repo.delete_task(user_id=user_id, task_id=task_id)
