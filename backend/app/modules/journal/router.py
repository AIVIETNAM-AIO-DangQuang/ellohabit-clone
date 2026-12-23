from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.journal.schemas import (
    JournalCreateRequest,
    JournalEntryData,
    JournalLabelCreateRequest,
    JournalLabelData,
    JournalUpdateRequest,
)
from app.modules.journal.service import JournalService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/journal",
    tags=["Journal"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("/labels", response_model=SuccessEnvelope[list[JournalLabelData]])
async def list_labels(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[JournalLabelData]]:
    return ok(await JournalService(uow).list_labels(user_id=current_user.id))


@router.post(
    "/labels",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[JournalLabelData],
)
async def create_label(
    payload: JournalLabelCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[JournalLabelData]:
    return ok(await JournalService(uow).create_label(user_id=current_user.id, payload=payload))


@router.delete("/labels/{label_id}", response_model=SuccessEnvelope[MessageData])
async def delete_label(
    label_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await JournalService(uow).delete_label(user_id=current_user.id, label_id=label_id)
    return ok(MessageData(message="Đã xóa nhãn nhật ký."))


@router.get("", response_model=SuccessEnvelope[list[JournalEntryData]])
async def list_journal_entries(
    q: str | None = Query(default=None, max_length=100),
    bookmarked: bool | None = Query(default=None),
    habit_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    label_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    cursor: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[JournalEntryData]]:
    items, pagination = await JournalService(uow).list_entries(
        user_id=current_user.id,
        q=q,
        bookmarked=bookmarked,
        habit_id=habit_id,
        label_id=label_id,
        cursor=cursor,
        limit=limit,
    )
    return ok(items, pagination=pagination)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[JournalEntryData],
)
async def create_journal_entry(
    payload: JournalCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[JournalEntryData]:
    return ok(await JournalService(uow).create_entry(user_id=current_user.id, payload=payload))


@router.get("/{entry_id}", response_model=SuccessEnvelope[JournalEntryData])
async def get_journal_entry(
    entry_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[JournalEntryData]:
    return ok(await JournalService(uow).get_entry(user_id=current_user.id, entry_id=entry_id))


@router.patch("/{entry_id}", response_model=SuccessEnvelope[JournalEntryData])
async def update_journal_entry(
    entry_id: uuid.UUID,
    payload: JournalUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[JournalEntryData]:
    return ok(
        await JournalService(uow).update_entry(
            user_id=current_user.id,
            entry_id=entry_id,
            payload=payload,
        )
    )


@router.post("/{entry_id}/bookmark", response_model=SuccessEnvelope[JournalEntryData])
async def toggle_journal_bookmark(
    entry_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[JournalEntryData]:
    return ok(await JournalService(uow).toggle_bookmark(user_id=current_user.id, entry_id=entry_id))


@router.delete("/{entry_id}", response_model=SuccessEnvelope[MessageData])
async def delete_journal_entry(
    entry_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await JournalService(uow).delete_entry(user_id=current_user.id, entry_id=entry_id)
    return ok(MessageData(message="Đã xóa mục nhật ký."))
