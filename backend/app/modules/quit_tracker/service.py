from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import UTC, datetime
from typing import Any, cast

from sqlalchemy import CursorResult, delete, desc, select

from app.core.errors import NotFoundError, ValidationDomainError
from app.db.uow import UnitOfWork
from app.modules.quit_tracker.domain.quit_milestones import calculate_quit_milestones
from app.modules.quit_tracker.models import QuitRelapse, QuitTracker
from app.modules.quit_tracker.schemas import (
    QuitMilestoneData,
    QuitRelapseCreateRequest,
    QuitRelapseData,
    QuitTrackerCreateRequest,
    QuitTrackerData,
    QuitTrackerUpdateRequest,
)


def _ensure_utc(value: datetime) -> datetime:
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


def _serialize_tracker(
    tracker: QuitTracker,
    relapses: list[QuitRelapse],
    *,
    now_utc: datetime,
) -> QuitTrackerData:
    start_utc = _ensure_utc(tracker.quit_start_at)
    elapsed_sec = max(0, int((now_utc - start_utc).total_seconds()))
    longest_sec = max(tracker.longest_streak_sec, elapsed_sec)
    progress = calculate_quit_milestones(elapsed_sec)

    return QuitTrackerData(
        id=tracker.id,
        name=tracker.name,
        reason=tracker.reason,
        icon=tracker.icon,
        color=tracker.color,
        quit_start_at=start_utc,
        milestone_notifications_enabled=tracker.milestone_notifications_enabled,
        elapsed_sec=elapsed_sec,
        longest_streak_sec=longest_sec,
        achieved_milestones_count=progress.achieved_count,
        next_milestone_label=progress.next_milestone_label,
        next_milestone_target_sec=progress.next_milestone_target_sec,
        next_milestone_progress_ratio=progress.next_milestone_progress_ratio,
        milestones=[
            QuitMilestoneData(
                label=m.label,
                target_sec=m.target_sec,
                achieved=m.achieved,
                progress_ratio=m.progress_ratio,
            )
            for m in progress.milestones
        ],
        relapses=[QuitRelapseData.model_validate(r) for r in relapses],
        created_at=tracker.created_at,
    )


class QuitTrackerService:
    """Service managing Quit Trackers, 14+ milestones, and immutable relapse history."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._session = uow.session

    async def list_trackers(self, *, user_id: uuid.UUID) -> list[QuitTrackerData]:
        now_utc = datetime.now(UTC)
        res = await self._session.execute(
            select(QuitTracker)
            .where(QuitTracker.user_id == user_id, QuitTracker.archived_at.is_(None))
            .order_by(QuitTracker.created_at.desc())
        )
        trackers = list(res.scalars().all())
        if not trackers:
            return []

        ids = [t.id for t in trackers]
        rel_res = await self._session.execute(
            select(QuitRelapse)
            .where(QuitRelapse.user_id == user_id, QuitRelapse.quit_tracker_id.in_(ids))
            .order_by(desc(QuitRelapse.relapsed_at))
        )
        rel_map: dict[uuid.UUID, list[QuitRelapse]] = defaultdict(list)
        for rel in rel_res.scalars().all():
            rel_map[rel.quit_tracker_id].append(rel)

        return [_serialize_tracker(t, rel_map[t.id], now_utc=now_utc) for t in trackers]

    async def get_tracker(
        self,
        *,
        user_id: uuid.UUID,
        tracker_id: uuid.UUID,
    ) -> QuitTrackerData:
        res = await self._session.execute(
            select(QuitTracker).where(
                QuitTracker.id == tracker_id,
                QuitTracker.user_id == user_id,
            )
        )
        tracker = res.scalar_one_or_none()
        if tracker is None:
            raise NotFoundError("Không tìm thấy mục tiêu từ bỏ.")

        rel_res = await self._session.execute(
            select(QuitRelapse)
            .where(QuitRelapse.user_id == user_id, QuitRelapse.quit_tracker_id == tracker.id)
            .order_by(desc(QuitRelapse.relapsed_at))
        )
        return _serialize_tracker(tracker, list(rel_res.scalars().all()), now_utc=datetime.now(UTC))

    async def create_tracker(
        self,
        *,
        user_id: uuid.UUID,
        payload: QuitTrackerCreateRequest,
    ) -> QuitTrackerData:
        now_utc = datetime.now(UTC)
        start_at = _ensure_utc(payload.quit_start_at) if payload.quit_start_at else now_utc
        if start_at > now_utc:
            raise ValidationDomainError(
                "Thời điểm bắt đầu từ bỏ không thể nằm trong tương lai.",
                code="FUTURE_DATE_NOT_ALLOWED",
            )

        tracker = QuitTracker(
            user_id=user_id,
            name=payload.name,
            reason=payload.reason,
            icon=payload.icon,
            color=payload.color,
            quit_start_at=start_at,
            milestone_notifications_enabled=payload.milestone_notifications_enabled,
            longest_streak_sec=max(0, int((now_utc - start_at).total_seconds())),
        )
        async with self._uow.transaction():
            self._session.add(tracker)
            await self._session.flush()
        return _serialize_tracker(tracker, [], now_utc=now_utc)

    async def update_tracker(
        self,
        *,
        user_id: uuid.UUID,
        tracker_id: uuid.UUID,
        payload: QuitTrackerUpdateRequest,
    ) -> QuitTrackerData:
        res = await self._session.execute(
            select(QuitTracker).where(
                QuitTracker.id == tracker_id,
                QuitTracker.user_id == user_id,
            )
        )
        tracker = res.scalar_one_or_none()
        if tracker is None:
            raise NotFoundError("Không tìm thấy mục tiêu từ bỏ.")

        now_utc = datetime.now(UTC)
        fields = payload.model_fields_set
        if "name" in fields and payload.name is not None:
            tracker.name = payload.name
        if "reason" in fields:
            tracker.reason = payload.reason
        if "icon" in fields and payload.icon is not None:
            tracker.icon = payload.icon
        if "color" in fields and payload.color is not None:
            tracker.color = payload.color
        if (
            "milestone_notifications_enabled" in fields
            and payload.milestone_notifications_enabled is not None
        ):
            tracker.milestone_notifications_enabled = payload.milestone_notifications_enabled
        if "quit_start_at" in fields and payload.quit_start_at is not None:
            new_start = _ensure_utc(payload.quit_start_at)
            if new_start > now_utc:
                raise ValidationDomainError(
                    "Thời điểm bắt đầu từ bỏ không thể nằm trong tương lai.",
                    code="FUTURE_DATE_NOT_ALLOWED",
                )
            tracker.quit_start_at = new_start
        tracker.updated_at = now_utc

        async with self._uow.transaction():
            await self._session.flush()
        return await self.get_tracker(user_id=user_id, tracker_id=tracker.id)

    async def log_relapse(
        self,
        *,
        user_id: uuid.UUID,
        tracker_id: uuid.UUID,
        payload: QuitRelapseCreateRequest,
    ) -> QuitTrackerData:
        """Atomically record an immutable relapse, preserve longest streak, and reset timer."""
        res = await self._session.execute(
            select(QuitTracker).where(
                QuitTracker.id == tracker_id,
                QuitTracker.user_id == user_id,
            )
        )
        tracker = res.scalar_one_or_none()
        if tracker is None:
            raise NotFoundError("Không tìm thấy mục tiêu từ bỏ.")

        now_utc = datetime.now(UTC)
        relapsed_at = _ensure_utc(payload.relapsed_at) if payload.relapsed_at else now_utc
        if relapsed_at > now_utc:
            raise ValidationDomainError("Thời điểm tái phát không thể nằm trong tương lai.")

        prev_start = _ensure_utc(tracker.quit_start_at)
        if relapsed_at < prev_start:
            raise ValidationDomainError("Thời điểm tái phát phải sau ngày bắt đầu từ bỏ hiện tại.")

        duration_sec = max(0, int((relapsed_at - prev_start).total_seconds()))

        async with self._uow.transaction():
            relapse = QuitRelapse(
                quit_tracker_id=tracker.id,
                user_id=user_id,
                previous_start_at=prev_start,
                relapsed_at=relapsed_at,
                streak_duration_sec=duration_sec,
                note=payload.note.strip() if payload.note and payload.note.strip() else None,
            )
            self._session.add(relapse)
            tracker.longest_streak_sec = max(tracker.longest_streak_sec, duration_sec)
            tracker.quit_start_at = relapsed_at
            tracker.updated_at = now_utc
            await self._session.flush()

        return await self.get_tracker(user_id=user_id, tracker_id=tracker.id)

    async def delete_tracker(self, *, user_id: uuid.UUID, tracker_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            res = cast(
                CursorResult[Any],
                await self._session.execute(
                    delete(QuitTracker).where(
                        QuitTracker.id == tracker_id,
                        QuitTracker.user_id == user_id,
                    )
                ),
            )
            if (res.rowcount or 0) == 0:
                raise NotFoundError("Không tìm thấy mục tiêu từ bỏ.")
