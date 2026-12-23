from __future__ import annotations

import uuid
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.tasks.schemas import (
    TaskCompleteData,
    TaskCreateRequest,
    TaskData,
    TaskListCreateRequest,
    TaskListData,
    TaskListUpdateRequest,
    TaskPriority,
    TaskRecurrenceScope,
    TaskUpdateRequest,
)
from app.modules.tasks.service import TaskService
from app.shared.envelopes import SuccessEnvelope, ok

task_lists_router = APIRouter(
    prefix="/task-lists",
    tags=["Tasks"],
    dependencies=[Depends(verify_csrf_origin)],
)

tasks_router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
    dependencies=[Depends(verify_csrf_origin)],
)


# ==================== TASK LISTS ====================


@task_lists_router.get("", response_model=SuccessEnvelope[list[TaskListData]])
async def list_task_lists(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[TaskListData]]:
    return ok(await TaskService(uow).list_task_lists(user_id=current_user.id))


@task_lists_router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[TaskListData],
)
async def create_task_list(
    payload: TaskListCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskListData]:
    return ok(await TaskService(uow).create_task_list(user_id=current_user.id, payload=payload))


@task_lists_router.patch("/{list_id}", response_model=SuccessEnvelope[TaskListData])
async def update_task_list(
    list_id: uuid.UUID,
    payload: TaskListUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskListData]:
    return ok(
        await TaskService(uow).update_task_list(
            user_id=current_user.id,
            list_id=list_id,
            payload=payload,
        )
    )


@task_lists_router.delete("/{list_id}", response_model=SuccessEnvelope[MessageData])
async def delete_task_list(
    list_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await TaskService(uow).delete_task_list(user_id=current_user.id, list_id=list_id)
    return ok(MessageData(message="Đã xóa danh sách công việc."))


# ==================== TASKS ====================


@tasks_router.get("", response_model=SuccessEnvelope[list[TaskData]])
async def list_tasks(
    list_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    task_status: Literal["pending", "completed", "wont_do", "all"] | None = Query(
        default=None,
        alias="status",
    ),
    priority: TaskPriority | None = Query(default=None),  # noqa: B008
    category: str | None = Query(default=None, max_length=40),
    due_date: date | None = Query(default=None),  # noqa: B008
    due_before: date | None = Query(default=None),  # noqa: B008
    due_after: date | None = Query(default=None),  # noqa: B008
    search: str | None = Query(default=None, max_length=100),
    cursor: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[TaskData]]:
    items, pagination = await TaskService(uow).list_tasks(
        user_id=current_user.id,
        task_list_id=list_id,
        status=task_status,
        priority=priority,
        category=category,
        due_date=due_date,
        due_before=due_before,
        due_after=due_after,
        search=search,
        cursor=cursor,
        limit=limit,
    )
    return ok(items, pagination=pagination)


@tasks_router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[TaskData],
)
async def create_task(
    payload: TaskCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskData]:
    return ok(await TaskService(uow).create_task(user_id=current_user.id, payload=payload))


@tasks_router.get("/{task_id}", response_model=SuccessEnvelope[TaskData])
async def get_task(
    task_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskData]:
    return ok(await TaskService(uow).get_task(user_id=current_user.id, task_id=task_id))


@tasks_router.patch("/{task_id}", response_model=SuccessEnvelope[TaskData])
async def update_task(
    task_id: uuid.UUID,
    payload: TaskUpdateRequest,
    scope: TaskRecurrenceScope = Query(default="this_only"),  # noqa: B008
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskData]:
    return ok(
        await TaskService(uow).update_task(
            user_id=current_user.id,
            task_id=task_id,
            payload=payload,
            scope=scope,
        )
    )


@tasks_router.post("/{task_id}/complete", response_model=SuccessEnvelope[TaskCompleteData])
async def complete_task(
    task_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskCompleteData]:
    return ok(await TaskService(uow).complete_task(user_id=current_user.id, task_id=task_id))


@tasks_router.post("/{task_id}/reopen", response_model=SuccessEnvelope[TaskData])
async def reopen_task(
    task_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TaskData]:
    return ok(await TaskService(uow).reopen_task(user_id=current_user.id, task_id=task_id))


@tasks_router.delete("/{task_id}", response_model=SuccessEnvelope[MessageData])
async def delete_task(
    task_id: uuid.UUID,
    scope: TaskRecurrenceScope = Query(default="this_only"),  # noqa: B008
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await TaskService(uow).delete_task(
        user_id=current_user.id,
        task_id=task_id,
        scope=scope,
    )
    return ok(MessageData(message="Đã xóa công việc."))
