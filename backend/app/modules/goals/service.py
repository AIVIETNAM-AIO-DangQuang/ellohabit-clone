from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import UTC, date, datetime
from decimal import Decimal
from typing import Any, Literal, cast

from sqlalchemy import CursorResult, and_, delete, select

from app.core.errors import NotFoundError
from app.db.uow import UnitOfWork
from app.modules.auth.repository import AuthRepository
from app.modules.goals.models import Goal
from app.modules.goals.schemas import (
    GoalCreateRequest,
    GoalData,
    GoalDirection,
    GoalPeriod,
    GoalStatus,
    GoalUpdateRequest,
)
from app.modules.habits.domain.habit_scheduler import WeekStartsOn, get_period_bounds
from app.modules.habits.models import Habit
from app.modules.habits.repository import HabitRepository
from app.shared.timezone import today_in_timezone


class GoalService:
    """Service managing daily/weekly/monthly/yearly goals with real HabitEntry progress."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._session = uow.session
        self._auth_repo = AuthRepository(uow.session)
        self._habit_repo = HabitRepository(uow.session)

    async def _time_ctx(self, user_id: uuid.UUID) -> tuple[date, WeekStartsOn]:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        tz_name = prefs.timezone if prefs else "UTC"
        week_starts_on = cast(WeekStartsOn, prefs.week_starts_on if prefs else "monday")
        return today_in_timezone(tz_name), week_starts_on

    def _compute_goal_data(
        self,
        goal: Goal,
        *,
        habit: Habit | None,
        habit_entries_totals: dict[date, Decimal],
        today_local: date,
        week_starts_on: WeekStartsOn,
    ) -> GoalData:
        period = cast(GoalPeriod, goal.period)
        direction = cast(GoalDirection, goal.direction)
        p_start, p_end = get_period_bounds(period, today_local, week_starts_on)

        if goal.habit_id is not None:
            current_val = sum(
                (amt for d, amt in habit_entries_totals.items() if p_start <= d <= p_end),
                Decimal("0"),
            )
        else:
            current_val = goal.current_value

        target = goal.target_value
        ratio = float(min(Decimal("1"), current_val / target)) if target > 0 else 0.0
        if direction == "positive":
            remaining = max(Decimal("0"), target - current_val)
            status_val: GoalStatus = "achieved" if current_val >= target else "in_progress"
        else:
            remaining = max(Decimal("0"), target - current_val)
            status_val = "exceeded" if current_val > target else "in_progress"

        return GoalData(
            id=goal.id,
            habit_id=goal.habit_id,
            habit_name=habit.name if habit else None,
            title=goal.title,
            period=period,
            direction=direction,
            target_value=float(target),
            current_value=float(current_val),
            unit=goal.unit,
            color=goal.color,
            effective_from=goal.effective_from,
            effective_to=goal.effective_to,
            is_active=goal.is_active,
            period_start=p_start,
            period_end=p_end,
            progress_ratio=ratio,
            remaining_value=float(remaining),
            status=status_val,
            created_at=goal.created_at,
        )

    async def list_goals(
        self,
        *,
        user_id: uuid.UUID,
        period: GoalPeriod | None = None,
        active_only: bool = True,
    ) -> list[GoalData]:
        today_local, week_starts_on = await self._time_ctx(user_id)
        conditions = [Goal.user_id == user_id]
        if period is not None:
            conditions.append(Goal.period == period)
        if active_only:
            conditions.append(Goal.is_active.is_(True))

        res = await self._session.execute(
            select(Goal).where(and_(*conditions)).order_by(Goal.created_at.desc())
        )
        goals = list(res.scalars().all())

        habit_ids = list({g.habit_id for g in goals if g.habit_id is not None})
        habits = await self._habit_repo.list_habits(user_id=user_id, archived=False)
        habits_map = {h.id: h for h in habits}
        entries = await self._habit_repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=habit_ids,
        )
        totals_by_habit: dict[uuid.UUID, dict[date, Decimal]] = defaultdict(
            lambda: defaultdict(lambda: Decimal("0"))
        )
        for ent in entries:
            if ent.status == "logged":
                totals_by_habit[ent.habit_id][ent.entry_date] += ent.amount

        return [
            self._compute_goal_data(
                g,
                habit=habits_map.get(g.habit_id) if g.habit_id else None,
                habit_entries_totals=totals_by_habit[g.habit_id] if g.habit_id else {},
                today_local=today_local,
                week_starts_on=week_starts_on,
            )
            for g in goals
        ]

    async def create_goal(
        self,
        *,
        user_id: uuid.UUID,
        payload: GoalCreateRequest,
    ) -> GoalData:
        today_local, week_starts_on = await self._time_ctx(user_id)
        habit: Habit | None = None
        if payload.habit_id is not None:
            habit = await self._habit_repo.get_habit(user_id=user_id, habit_id=payload.habit_id)
            if habit is None:
                raise NotFoundError("Không tìm thấy thói quen liên kết.")

        goal = Goal(
            user_id=user_id,
            habit_id=payload.habit_id,
            title=payload.title,
            period=payload.period,
            direction=payload.direction,
            target_value=payload.target_value,
            current_value=Decimal("0") if payload.habit_id else payload.current_value,
            unit=habit.unit if habit and payload.unit == "lần" else payload.unit,
            color=habit.color if habit and payload.color == "lavender" else payload.color,
            effective_from=payload.effective_from or today_local,
            is_active=True,
        )
        async with self._uow.transaction():
            self._session.add(goal)
            await self._session.flush()

        entries = (
            await self._habit_repo.list_entries_for_habits(
                user_id=user_id,
                habit_ids=[habit.id],
            )
            if habit
            else []
        )
        totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
        for ent in entries:
            if ent.status == "logged":
                totals[ent.entry_date] += ent.amount

        return self._compute_goal_data(
            goal,
            habit=habit,
            habit_entries_totals=totals,
            today_local=today_local,
            week_starts_on=week_starts_on,
        )

    async def update_goal(
        self,
        *,
        user_id: uuid.UUID,
        goal_id: uuid.UUID,
        payload: GoalUpdateRequest,
    ) -> GoalData:
        res = await self._session.execute(
            select(Goal).where(Goal.id == goal_id, Goal.user_id == user_id)
        )
        goal = res.scalar_one_or_none()
        if goal is None:
            raise NotFoundError("Không tìm thấy mục tiêu.")

        fields = payload.model_fields_set
        if "title" in fields and payload.title is not None:
            goal.title = payload.title
        if "period" in fields and payload.period is not None:
            goal.period = payload.period
        if "direction" in fields and payload.direction is not None:
            goal.direction = payload.direction
        if "target_value" in fields and payload.target_value is not None:
            goal.target_value = payload.target_value
        if (
            "current_value" in fields
            and payload.current_value is not None
            and goal.habit_id is None
        ):
            goal.current_value = payload.current_value
        if "unit" in fields and payload.unit is not None:
            goal.unit = payload.unit
        if "color" in fields and payload.color is not None:
            goal.color = payload.color
        if "is_active" in fields and payload.is_active is not None:
            goal.is_active = payload.is_active
        goal.updated_at = datetime.now(UTC)

        async with self._uow.transaction():
            await self._session.flush()

        today_local, week_starts_on = await self._time_ctx(user_id)
        habit = (
            await self._habit_repo.get_habit(user_id=user_id, habit_id=goal.habit_id)
            if goal.habit_id
            else None
        )
        totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
        if habit:
            for ent in await self._habit_repo.list_entries_for_habits(
                user_id=user_id,
                habit_ids=[habit.id],
            ):
                if ent.status == "logged":
                    totals[ent.entry_date] += ent.amount

        return self._compute_goal_data(
            goal,
            habit=habit,
            habit_entries_totals=totals,
            today_local=today_local,
            week_starts_on=week_starts_on,
        )

    async def delete_goal(self, *, user_id: uuid.UUID, goal_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            res = cast(
                CursorResult[Any],
                await self._session.execute(
                    delete(Goal).where(Goal.id == goal_id, Goal.user_id == user_id)
                ),
            )
            if (res.rowcount or 0) == 0:
                raise NotFoundError("Không tìm thấy mục tiêu.")


def _unused_literal_guard() -> Literal["ok"]:
    return "ok"
