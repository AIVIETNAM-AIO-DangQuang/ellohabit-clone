from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from typing import Literal, cast

from app.core.errors import NotFoundError
from app.db.uow import UnitOfWork
from app.modules.analytics.domain.streak_engine import (
    calculate_habit_analytics,
    evaluate_day_progress,
)
from app.modules.analytics.schemas import (
    ChartPointData,
    HabitAnalyticsData,
    HabitReportItemData,
    HabitReportsData,
    HeatmapCellData,
    StreakSegmentData,
)
from app.modules.auth.repository import AuthRepository
from app.modules.habits.domain.habit_scheduler import (
    GoalPeriod,
    WeekStartsOn,
    get_month_bounds,
    get_period_bounds,
)
from app.modules.habits.models import Habit, HabitEntry
from app.modules.habits.repository import HabitRepository
from app.modules.habits.schemas import PeriodProgressData
from app.modules.habits.service import build_analytics_config, to_entry_records
from app.shared.timezone import today_in_timezone


class AnalyticsService:
    """Read-focused service delegating all calculations to the pure Streak Engine."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._habit_repo = HabitRepository(uow.session)
        self._auth_repo = AuthRepository(uow.session)

    async def _time_ctx(self, user_id: uuid.UUID) -> tuple[str, WeekStartsOn, date, date | None]:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        tz_name = prefs.timezone if prefs else "UTC"
        week_starts_on = cast(WeekStartsOn, prefs.week_starts_on if prefs else "monday")
        today_local = today_in_timezone(tz_name)
        grace_until = prefs.timezone_grace_until_date if prefs else None
        return tz_name, week_starts_on, today_local, grace_until

    def _build_cells(
        self,
        *,
        habit: Habit,
        entries: list[HabitEntry],
        range_start: date,
        range_end: date,
        today_local: date,
        tz_name: str,
    ) -> list[HeatmapCellData]:
        cfg = build_analytics_config(habit, tz_name=tz_name)
        totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
        skipped: set[date] = set()
        for e in entries:
            if e.status == "skipped":
                skipped.add(e.entry_date)
            else:
                totals[e.entry_date] += e.amount

        cells: list[HeatmapCellData] = []
        cursor = range_start
        while cursor <= range_end:
            day_eval = evaluate_day_progress(
                cfg,
                cursor,
                totals.get(cursor, Decimal("0")),
                cursor in skipped,
                today_local=today_local,
            )
            cells.append(
                HeatmapCellData(
                    date=cursor,
                    amount=float(day_eval.total_amount),
                    ratio=day_eval.progress_ratio,
                    status=day_eval.status,
                )
            )
            cursor += timedelta(days=1)
        return cells

    async def get_habit_analytics(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        timeframe: Literal["day", "week", "month", "year", "all"] = "month",
        anchor_date: date | None = None,
    ) -> HabitAnalyticsData:
        habit = await self._habit_repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        tz_name, week_starts_on, today_local, grace_until = await self._time_ctx(user_id)
        anchor = anchor_date or today_local
        entries = await self._habit_repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=[habit.id],
        )
        res = calculate_habit_analytics(
            build_analytics_config(habit, tz_name=tz_name),
            to_entry_records(entries),
            today_local=today_local,
            week_starts_on=week_starts_on,
            timezone_grace_until_date=grace_until,
            timeframe=timeframe,
            anchor_date=anchor,
        )
        m_start, m_end = get_month_bounds(anchor)
        month_cells = self._build_cells(
            habit=habit,
            entries=entries,
            range_start=m_start,
            range_end=m_end,
            today_local=today_local,
            tz_name=tz_name,
        )

        return HabitAnalyticsData(
            habit_id=habit.id,
            timeframe=timeframe,
            anchor_date=anchor,
            current_streak=res.current_streak,
            longest_streak=res.longest_streak,
            streak_unit=res.streak_unit,
            completion_rate=res.completion_rate,
            completed_periods=res.completed_periods,
            scheduled_periods=res.scheduled_periods,
            total_amount=float(res.total_amount),
            average_per_period=float(res.average_per_period),
            daily_record=float(res.daily_record),
            daily_record_date=res.daily_record_date,
            weekly_record=float(res.weekly_record),
            monthly_record=float(res.monthly_record),
            streaks_history=[
                StreakSegmentData(
                    start_date=s.start_date,
                    end_date=s.end_date,
                    length=s.length,
                )
                for s in res.streaks_history
            ],
            today_progress=PeriodProgressData(
                period_start=res.today_progress.period_start,
                period_end=res.today_progress.period_end,
                total_amount=float(res.today_progress.total_amount),
                target_value=float(res.today_progress.target_value),
                progress_ratio=res.today_progress.progress_ratio,
                is_completed=res.today_progress.is_completed,
                is_exceeded=res.today_progress.is_exceeded,
                is_skipped=res.today_progress.is_skipped,
                status=res.today_progress.status,
            ),
            chart_points=[
                ChartPointData(
                    label=pt.label,
                    date_key=pt.date_key,
                    value=float(pt.value),
                    completed=pt.completed,
                )
                for pt in res.chart_points
            ],
            month_cells=month_cells,
        )

    async def get_reports(
        self,
        *,
        user_id: uuid.UUID,
        view: Literal["week", "month", "year"] = "month",
        anchor_date: date | None = None,
        category_id: uuid.UUID | None = None,
    ) -> HabitReportsData:
        tz_name, week_starts_on, today_local, grace_until = await self._time_ctx(user_id)
        anchor = anchor_date or today_local
        period_map: dict[str, GoalPeriod] = {
            "week": "weekly",
            "month": "monthly",
            "year": "yearly",
        }
        p_start, p_end = get_period_bounds(period_map[view], anchor, week_starts_on)

        habits = await self._habit_repo.list_habits(
            user_id=user_id,
            archived=False,
            category_id=category_id,
        )
        entries = await self._habit_repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=[h.id for h in habits],
        )
        entries_by_habit: dict[uuid.UUID, list[HabitEntry]] = defaultdict(list)
        for ent in entries:
            entries_by_habit[ent.habit_id].append(ent)

        items: list[HabitReportItemData] = []
        for habit in habits:
            h_entries = entries_by_habit[habit.id]
            stats = calculate_habit_analytics(
                build_analytics_config(habit, tz_name=tz_name),
                to_entry_records(h_entries),
                today_local=today_local,
                week_starts_on=week_starts_on,
                timezone_grace_until_date=grace_until,
            )
            cells = self._build_cells(
                habit=habit,
                entries=h_entries,
                range_start=p_start,
                range_end=p_end,
                today_local=today_local,
                tz_name=tz_name,
            )
            items.append(
                HabitReportItemData(
                    habit_id=habit.id,
                    name=habit.name,
                    color=habit.color,
                    unit=habit.unit,
                    target_value=float(habit.target_value),
                    goal_period=habit.goal_period,
                    completion_rate=stats.completion_rate,
                    current_streak=stats.current_streak,
                    cells=cells,
                )
            )

        return HabitReportsData(
            view=view,
            anchor_date=anchor,
            period_start=p_start,
            period_end=p_end,
            items=items,
        )
