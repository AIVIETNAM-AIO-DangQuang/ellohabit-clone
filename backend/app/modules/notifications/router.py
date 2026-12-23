from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.notifications.schemas import NotificationData, NotificationListData
from app.modules.notifications.service import NotificationService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("", response_model=SuccessEnvelope[NotificationListData])
async def list_notifications(
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[NotificationListData]:
    return ok(
        await NotificationService(uow).list_notifications(user_id=current_user.id, limit=limit)
    )


@router.post("/{notification_id}/read", response_model=SuccessEnvelope[NotificationData])
async def mark_notification_read(
    notification_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[NotificationData]:
    return ok(
        await NotificationService(uow).mark_read(
            user_id=current_user.id,
            notification_id=notification_id,
        )
    )


@router.post("/read-all", response_model=SuccessEnvelope[MessageData])
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await NotificationService(uow).mark_all_read(user_id=current_user.id)
    return ok(MessageData(message="Đã đánh dấu tất cả thông báo là đã đọc."))
