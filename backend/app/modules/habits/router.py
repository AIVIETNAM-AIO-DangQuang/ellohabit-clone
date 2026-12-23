from __future__ import annotations

import uuid
from datetime import date

from fastapi import APIRouter, Depends, Header, Query, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.habits.schemas import (
    HabitCategoryCreate,
    HabitCategoryData,
    HabitCategoryUpdate,
    HabitCreateRequest,
    HabitData,
    HabitEntryCreateRequest,
    HabitEntryData,
    HabitEntryMutationResult,
    HabitEntryUpdateRequest,
    HabitReminderCreate,
    HabitReminderData,
    HabitReminderUpdate,
    HabitUpdateRequest,
)
from app.modules.habits.service import HabitService
from app.shared.envelopes import SuccessEnvelope, ok

categories_router = APIRouter(
    prefix="/habit-categories",
    tags=["Habits"],
    dependencies=[Depends(verify_csrf_origin)],
)

habits_router = APIRouter(
    prefix="/habits",
    tags=["Habits"],
    dependencies=[Depends(verify_csrf_origin)],
)


# ==================== CATEGORIES ====================


@categories_router.get("", response_model=SuccessEnvelope[list[HabitCategoryData]])
async def list_categories(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[HabitCategoryData]]:
    return ok(await HabitService(uow).list_categories(user_id=current_user.id))


@categories_router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[HabitCategoryData],
)
async def create_category(
    payload: HabitCategoryCreate,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitCategoryData]:
    return ok(await HabitService(uow).create_category(user_id=current_user.id, payload=payload))


@categories_router.patch("/{category_id}", response_model=SuccessEnvelope[HabitCategoryData])
async def update_category(
    category_id: uuid.UUID,
    payload: HabitCategoryUpdate,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitCategoryData]:
    return ok(
        await HabitService(uow).update_category(
            user_id=current_user.id,
            category_id=category_id,
            payload=payload,
        )
    )


@categories_router.delete("/{category_id}", response_model=SuccessEnvelope[MessageData])
async def delete_category(
    category_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await HabitService(uow).delete_category(user_id=current_user.id, category_id=category_id)
    return ok(MessageData(message="Đã xóa danh mục thói quen."))


# ==================== HABITS ====================


@habits_router.get("", response_model=SuccessEnvelope[list[HabitData]])
async def list_habits(
    archived: bool = Query(default=False),
    category_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[HabitData]]:
    return ok(
        await HabitService(uow).list_habits(
            user_id=current_user.id,
            archived=archived,
            category_id=category_id,
        )
    )


@habits_router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[HabitData],
)
async def create_habit(
    payload: HabitCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitData]:
    return ok(await HabitService(uow).create_habit(user_id=current_user.id, payload=payload))


@habits_router.get("/{habit_id}", response_model=SuccessEnvelope[HabitData])
async def get_habit(
    habit_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitData]:
    return ok(await HabitService(uow).get_habit(user_id=current_user.id, habit_id=habit_id))


@habits_router.patch("/{habit_id}", response_model=SuccessEnvelope[HabitData])
async def update_habit(
    habit_id: uuid.UUID,
    payload: HabitUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitData]:
    return ok(
        await HabitService(uow).update_habit(
            user_id=current_user.id,
            habit_id=habit_id,
            payload=payload,
        )
    )


@habits_router.delete("/{habit_id}", response_model=SuccessEnvelope[MessageData])
async def delete_habit(
    habit_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await HabitService(uow).delete_habit(user_id=current_user.id, habit_id=habit_id)
    return ok(MessageData(message="Đã xóa thói quen."))


@habits_router.post("/{habit_id}/archive", response_model=SuccessEnvelope[HabitData])
async def archive_habit(
    habit_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitData]:
    return ok(await HabitService(uow).archive_habit(user_id=current_user.id, habit_id=habit_id))


@habits_router.post("/{habit_id}/unarchive", response_model=SuccessEnvelope[HabitData])
async def unarchive_habit(
    habit_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitData]:
    return ok(await HabitService(uow).unarchive_habit(user_id=current_user.id, habit_id=habit_id))


# ==================== REMINDERS ====================


@habits_router.post(
    "/{habit_id}/reminders",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[HabitReminderData],
)
async def add_reminder(
    habit_id: uuid.UUID,
    payload: HabitReminderCreate,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitReminderData]:
    return ok(
        await HabitService(uow).add_reminder(
            user_id=current_user.id,
            habit_id=habit_id,
            payload=payload,
        )
    )


@habits_router.patch(
    "/{habit_id}/reminders/{reminder_id}",
    response_model=SuccessEnvelope[HabitReminderData],
)
async def update_reminder(
    habit_id: uuid.UUID,
    reminder_id: uuid.UUID,
    payload: HabitReminderUpdate,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitReminderData]:
    return ok(
        await HabitService(uow).update_reminder(
            user_id=current_user.id,
            habit_id=habit_id,
            reminder_id=reminder_id,
            payload=payload,
        )
    )


@habits_router.delete(
    "/{habit_id}/reminders/{reminder_id}",
    response_model=SuccessEnvelope[MessageData],
)
async def delete_reminder(
    habit_id: uuid.UUID,
    reminder_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await HabitService(uow).delete_reminder(
        user_id=current_user.id,
        habit_id=habit_id,
        reminder_id=reminder_id,
    )
    return ok(MessageData(message="Đã xóa lời nhắc."))


# ==================== HABIT ENTRIES ====================


@habits_router.get("/{habit_id}/entries", response_model=SuccessEnvelope[list[HabitEntryData]])
async def list_entries(
    habit_id: uuid.UUID,
    start_date: date | None = Query(default=None),  # noqa: B008
    end_date: date | None = Query(default=None),  # noqa: B008
    cursor: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[HabitEntryData]]:
    items, pagination = await HabitService(uow).list_entries(
        user_id=current_user.id,
        habit_id=habit_id,
        start_date=start_date,
        end_date=end_date,
        cursor=cursor,
        limit=limit,
    )
    return ok(items, pagination=pagination)


@habits_router.post(
    "/{habit_id}/entries",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[HabitEntryMutationResult],
)
async def create_entry(
    habit_id: uuid.UUID,
    payload: HabitEntryCreateRequest,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitEntryMutationResult]:
    return ok(
        await HabitService(uow).create_entry(
            user_id=current_user.id,
            habit_id=habit_id,
            payload=payload,
            idempotency_key=idempotency_key,
        )
    )


@habits_router.patch(
    "/{habit_id}/entries/{entry_id}",
    response_model=SuccessEnvelope[HabitEntryMutationResult],
)
async def update_entry(
    habit_id: uuid.UUID,
    entry_id: uuid.UUID,
    payload: HabitEntryUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitEntryMutationResult]:
    return ok(
        await HabitService(uow).update_entry(
            user_id=current_user.id,
            habit_id=habit_id,
            entry_id=entry_id,
            payload=payload,
        )
    )


@habits_router.delete(
    "/{habit_id}/entries/{entry_id}",
    response_model=SuccessEnvelope[HabitEntryMutationResult],
)
async def delete_entry(
    habit_id: uuid.UUID,
    entry_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitEntryMutationResult]:
    return ok(
        await HabitService(uow).delete_entry(
            user_id=current_user.id,
            habit_id=habit_id,
            entry_id=entry_id,
        )
    )
