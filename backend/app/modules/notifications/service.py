from __future__ import annotations

import uuid
from datetime import UTC, datetime

from sqlalchemy import desc, func, select, update

from app.core.errors import NotFoundError
from app.db.uow import UnitOfWork
from app.modules.notifications.models import Notification
from app.modules.notifications.schemas import NotificationData, NotificationListData


class NotificationService:
    """In-app notification center strictly isolated per user."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._session = uow.session

    async def list_notifications(
        self,
        *,
        user_id: uuid.UUID,
        limit: int = 30,
    ) -> NotificationListData:
        res = await self._session.execute(
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(desc(Notification.created_at))
            .limit(limit)
        )
        items = list(res.scalars().all())

        unread_res = await self._session.execute(
            select(func.count(Notification.id)).where(
                Notification.user_id == user_id,
                Notification.read_at.is_(None),
            )
        )
        unread = int(unread_res.scalar_one() or 0)
        return NotificationListData(
            unread_count=unread,
            items=[NotificationData.model_validate(i) for i in items],
        )

    async def mark_read(
        self,
        *,
        user_id: uuid.UUID,
        notification_id: uuid.UUID,
    ) -> NotificationData:
        res = await self._session.execute(
            select(Notification).where(
                Notification.id == notification_id,
                Notification.user_id == user_id,
            )
        )
        row = res.scalar_one_or_none()
        if row is None:
            raise NotFoundError("Không tìm thấy thông báo.")
        if row.read_at is None:
            row.read_at = datetime.now(UTC)
            async with self._uow.transaction():
                await self._session.flush()
        return NotificationData.model_validate(row)

    async def mark_all_read(self, *, user_id: uuid.UUID) -> int:
        now_utc = datetime.now(UTC)
        async with self._uow.transaction():
            await self._session.execute(
                update(Notification)
                .where(Notification.user_id == user_id, Notification.read_at.is_(None))
                .values(read_at=now_utc)
            )
        return 0
