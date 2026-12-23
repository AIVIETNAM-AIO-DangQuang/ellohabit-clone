from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta
from typing import Any, Literal, cast

from sqlalchemy import CursorResult, delete, desc, select

from app.core.errors import NotFoundError
from app.db.uow import UnitOfWork
from app.modules.auth.repository import AuthRepository
from app.modules.habits.repository import HabitRepository
from app.modules.timer.domain.timer_calculator import convert_seconds_to_habit_amount
from app.modules.timer.models import TimerSession
from app.modules.timer.schemas import TimerMode, TimerSessionCreateRequest, TimerSessionData
from app.shared.timezone import today_in_timezone


class TimerService:
    """Service persisting completed Stopwatch/Countdown sessions and atomic HabitEntry logs."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._session = uow.session
        self._habit_repo = HabitRepository(uow.session)
        self._auth_repo = AuthRepository(uow.session)

    async def list_sessions(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID | None = None,
        limit: int = 30,
    ) -> list[TimerSessionData]:
        stmt = select(TimerSession).where(TimerSession.user_id == user_id)
        if habit_id is not None:
            stmt = stmt.where(TimerSession.focus_habit_id == habit_id)
        res = await self._session.execute(stmt.order_by(desc(TimerSession.started_at)).limit(limit))
        return [
            TimerSessionData(
                id=s.id,
                focus_habit_id=s.focus_habit_id,
                habit_name_snapshot=s.habit_name_snapshot,
                habit_entry_id=s.habit_entry_id,
                mode=cast(TimerMode, s.mode),
                target_duration_sec=s.target_duration_sec,
                elapsed_sec=s.elapsed_sec,
                events_json=s.events_json,
                note=s.note,
                started_at=s.started_at,
                ended_at=s.ended_at,
            )
            for s in res.scalars().all()
        ]

    async def create_session(
        self,
        *,
        user_id: uuid.UUID,
        payload: TimerSessionCreateRequest,
        idempotency_key: str | None = None,
    ) -> TimerSessionData:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        tz_name = prefs.timezone if prefs else "UTC"
        today_local = today_in_timezone(tz_name)

        ended_at = payload.ended_at or datetime.now(UTC)
        started_at = payload.started_at or (ended_at - timedelta(seconds=payload.elapsed_sec))

        habit = None
        if payload.focus_habit_id is not None:
            habit = await self._habit_repo.get_habit(
                user_id=user_id,
                habit_id=payload.focus_habit_id,
            )
            if habit is None:
                raise NotFoundError("Không tìm thấy thói quen liên kết với bộ đếm giờ.")

        logged_amount: float | None = None
        habit_entry_id: uuid.UUID | None = None

        async with self._uow.transaction():
            if habit is not None and payload.log_to_habit and habit.archived_at is None:
                is_binary = habit.tracking_type == "binary"
                day_entries = await self._habit_repo.list_entries_for_day(
                    user_id=user_id,
                    habit_id=habit.id,
                    entry_date=today_local,
                )
                already_binary_done = is_binary and any(e.status == "logged" for e in day_entries)
                if not already_binary_done and today_local >= habit.start_date:
                    amount = convert_seconds_to_habit_amount(
                        payload.elapsed_sec,
                        tracking_type=habit.tracking_type,
                        unit=habit.unit,
                    )
                    await self._habit_repo.delete_entries_for_day_by_status(
                        user_id=user_id,
                        habit_id=habit.id,
                        entry_date=today_local,
                        status="skipped",
                    )
                    entry = await self._habit_repo.create_entry(
                        user_id=user_id,
                        habit_id=habit.id,
                        entry_date=today_local,
                        logged_at=ended_at,
                        amount=amount,
                        status="logged",
                        source="timer",
                        is_binary_habit=is_binary,
                        idempotency_key=idempotency_key,
                        note=payload.note or f"Phiên đếm giờ ({payload.elapsed_sec}s)",
                    )
                    habit_entry_id = entry.id
                    logged_amount = float(amount)

            session_row = TimerSession(
                user_id=user_id,
                focus_habit_id=habit.id if habit else None,
                habit_name_snapshot=habit.name if habit else None,
                habit_entry_id=habit_entry_id,
                mode=payload.mode,
                target_duration_sec=payload.target_duration_sec,
                elapsed_sec=payload.elapsed_sec,
                events_json=payload.events_json,
                note=payload.note,
                started_at=started_at,
                ended_at=ended_at,
            )
            self._session.add(session_row)
            await self._session.flush()

        return TimerSessionData(
            id=session_row.id,
            focus_habit_id=session_row.focus_habit_id,
            habit_name_snapshot=session_row.habit_name_snapshot,
            habit_entry_id=session_row.habit_entry_id,
            logged_amount=logged_amount,
            mode=cast(Literal["stopwatch", "countdown"], session_row.mode),
            target_duration_sec=session_row.target_duration_sec,
            elapsed_sec=session_row.elapsed_sec,
            events_json=session_row.events_json,
            note=session_row.note,
            started_at=session_row.started_at,
            ended_at=session_row.ended_at,
        )

    async def delete_session(self, *, user_id: uuid.UUID, session_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            res = cast(
                CursorResult[Any],
                await self._session.execute(
                    delete(TimerSession).where(
                        TimerSession.id == session_id,
                        TimerSession.user_id == user_id,
                    )
                ),
            )
            if (res.rowcount or 0) == 0:
                raise NotFoundError("Không tìm thấy phiên đếm giờ.")
