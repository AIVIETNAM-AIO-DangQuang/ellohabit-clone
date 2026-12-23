from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.quit_tracker.schemas import (
    QuitRelapseCreateRequest,
    QuitTrackerCreateRequest,
    QuitTrackerData,
    QuitTrackerUpdateRequest,
)
from app.modules.quit_tracker.service import QuitTrackerService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/quit-trackers",
    tags=["QuitTracker"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("", response_model=SuccessEnvelope[list[QuitTrackerData]])
async def list_quit_trackers(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[QuitTrackerData]]:
    return ok(await QuitTrackerService(uow).list_trackers(user_id=current_user.id))


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[QuitTrackerData],
)
async def create_quit_tracker(
    payload: QuitTrackerCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[QuitTrackerData]:
    return ok(
        await QuitTrackerService(uow).create_tracker(user_id=current_user.id, payload=payload)
    )


@router.get("/{tracker_id}", response_model=SuccessEnvelope[QuitTrackerData])
async def get_quit_tracker(
    tracker_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[QuitTrackerData]:
    return ok(
        await QuitTrackerService(uow).get_tracker(user_id=current_user.id, tracker_id=tracker_id)
    )


@router.patch("/{tracker_id}", response_model=SuccessEnvelope[QuitTrackerData])
async def update_quit_tracker(
    tracker_id: uuid.UUID,
    payload: QuitTrackerUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[QuitTrackerData]:
    return ok(
        await QuitTrackerService(uow).update_tracker(
            user_id=current_user.id,
            tracker_id=tracker_id,
            payload=payload,
        )
    )


@router.post("/{tracker_id}/relapses", response_model=SuccessEnvelope[QuitTrackerData])
async def log_quit_relapse(
    tracker_id: uuid.UUID,
    payload: QuitRelapseCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[QuitTrackerData]:
    return ok(
        await QuitTrackerService(uow).log_relapse(
            user_id=current_user.id,
            tracker_id=tracker_id,
            payload=payload,
        )
    )


@router.delete("/{tracker_id}", response_model=SuccessEnvelope[MessageData])
async def delete_quit_tracker(
    tracker_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await QuitTrackerService(uow).delete_tracker(user_id=current_user.id, tracker_id=tracker_id)
    return ok(MessageData(message="Đã xóa mục tiêu từ bỏ."))
