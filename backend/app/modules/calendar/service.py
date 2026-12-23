from __future__ import annotations

import datetime as dt
import uuid
from collections import defaultdict
from decimal import Decimal
from typing import cast

from app.db.uow import UnitOfWork
from app.modules.auth.repository import AuthRepository
from app.modules.calendar.domain.calendar_aggregator import (
    AggregatedCalendarEvent,
    CalendarHabitInput,
    CalendarRecurrenceTemplate,
    CalendarTaskInput,
    CalendarView,
    aggregate_calendar,
    compute_calendar_window,
)
from app.modules.calendar.schemas import (
    CalendarData,
    CalendarDaySummaryData,
    CalendarEventData,
)
from app.modules.habits.domain.habit_scheduler import (
    FrequencyType,
    GoalPeriod,
    HabitScheduleSpec,
    WeekStartsOn,
)
from app.modules.habits.repository import HabitRepository
from app.modules.habits.service import build_analytics_config
from app.modules.tasks.repository import TaskRepository
from app.modules.tasks.service import to_recurrence_spec
from app.shared.timezone import today_in_timezone


def _to_event_schema(evt: AggregatedCalendarEvent) -> CalendarEventData:
    return CalendarEventData(
        id=evt.id,
        kind=evt.kind,
        source_id=evt.source_id,
        title=evt.title,
        description=evt.description,
        date=evt.date,
        span_start_date=evt.span_start_date,
        span_end_date=evt.span_end_date,
        is_multi_day=evt.is_multi_day,
        is_all_day=evt.is_all_day,
        start_time=evt.start_time,
        end_time=evt.end_time,
        color=evt.color,
        icon=evt.icon,
        status=evt.status,
        is_completed=evt.is_completed,
        is_overdue=evt.is_overdue,
        is_virtual=evt.is_virtual,
        priority=evt.priority,
        category=evt.category,
        progress_text=evt.progress_text,
        recurrence_id=evt.recurrence_id,
    )


class CalendarService:
    """Application service querying habits, entries, reminders, tasks & recurrences for Calendar."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._auth_repo = AuthRepository(uow.session)
        self._habit_repo = HabitRepository(uow.session)
        self._task_repo = TaskRepository(uow.session)

    async def get_calendar(
        self,
        *,
        user_id: uuid.UUID,
        view: CalendarView,
        anchor_date: dt.date | None = None,
        include_completed: bool = True,
    ) -> CalendarData:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        tz_name = prefs.timezone if prefs else "UTC"
        week_starts_on = cast(WeekStartsOn, prefs.week_starts_on if prefs else "monday")
        today_local = today_in_timezone(tz_name)
        target_anchor = anchor_date or today_local
        window_start, window_end = compute_calendar_window(view, target_anchor, week_starts_on)

        # Fetch habits, reminders, entries, tasks, and active recurrences in batched queries
        habits = await self._habit_repo.list_habits(user_id=user_id, archived=False)
        habit_ids = [h.id for h in habits]
        reminders = await self._habit_repo.list_reminders_for_habits(
            user_id=user_id,
            habit_ids=habit_ids,
        )
        entries = await self._habit_repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=habit_ids,
        )
        tasks = await self._task_repo.list_tasks_overlapping_window(
            user_id=user_id,
            window_start=window_start,
            window_end=window_end,
        )
        active_recurrences = await self._task_repo.list_active_recurrences(user_id)
        rec_ids = [r.id for r in active_recurrences]
        rec_tasks = await self._task_repo.list_tasks_by_recurrence_ids(
            user_id=user_id,
            recurrence_ids=rec_ids,
        )

        # Group reminders & entries
        rem_slots_by_habit: dict[uuid.UUID, list[tuple[dt.time, tuple[int, ...]]]] = defaultdict(
            list
        )
        for rem in reminders:
            if rem.enabled:
                rem_slots_by_habit[rem.habit_id].append((rem.reminder_time, tuple(rem.weekdays)))

        habit_totals: dict[uuid.UUID, dict[dt.date, Decimal]] = defaultdict(
            lambda: defaultdict(lambda: Decimal("0"))
        )
        habit_skipped: dict[uuid.UUID, set[dt.date]] = defaultdict(set)
        for ent in entries:
            if ent.status == "skipped":
                habit_skipped[ent.habit_id].add(ent.entry_date)
            else:
                habit_totals[ent.habit_id][ent.entry_date] += ent.amount

        habit_inputs: list[CalendarHabitInput] = [
            CalendarHabitInput(
                id=h.id,
                name=h.name,
                description=h.description,
                icon=h.icon,
                color=h.color,
                unit=h.unit,
                config=build_analytics_config(h, tz_name=tz_name),
                schedule=HabitScheduleSpec(
                    start_date=h.start_date,
                    goal_period=cast(GoalPeriod, h.goal_period),
                    frequency_type=cast(FrequencyType, h.frequency_type),
                    schedule_weekdays=tuple(h.schedule_weekdays or ()),
                    schedule_days_per_week=h.schedule_days_per_week,
                    custom_interval_days=h.custom_interval_days,
                ),
                reminder_slots=tuple(rem_slots_by_habit[h.id]),
            )
            for h in habits
        ]

        task_inputs: list[CalendarTaskInput] = [
            CalendarTaskInput(
                id=t.id,
                recurrence_id=t.recurrence_id,
                title=t.title,
                description=t.description,
                category=t.category,
                color=t.color,
                priority=t.priority,
                due_date=t.due_date,
                end_date=t.end_date,
                due_time=t.due_time,
                end_time=t.end_time,
                occurrence_date=t.occurrence_date,
                status=t.status,
            )
            for t in tasks
            if t.due_date is not None
        ]

        # Build virtual projection templates for active recurrence rules
        tasks_by_rec: dict[uuid.UUID, list[CalendarTaskInput]] = defaultdict(list)
        for rt in rec_tasks:
            if rt.recurrence_id is None or rt.due_date is None:
                continue
            tasks_by_rec[rt.recurrence_id].append(
                CalendarTaskInput(
                    id=rt.id,
                    recurrence_id=rt.recurrence_id,
                    title=rt.title,
                    description=rt.description,
                    category=rt.category,
                    color=rt.color,
                    priority=rt.priority,
                    due_date=rt.due_date,
                    end_date=rt.end_date,
                    due_time=rt.due_time,
                    end_time=rt.end_time,
                    occurrence_date=rt.occurrence_date,
                    status=rt.status,
                )
            )

        rec_templates: list[CalendarRecurrenceTemplate] = []
        for rule in active_recurrences:
            related = tasks_by_rec.get(rule.id)
            if not related:
                continue
            existing_dates = frozenset(t.occurrence_date or t.due_date for t in related)
            rec_templates.append(
                CalendarRecurrenceTemplate(
                    recurrence_id=rule.id,
                    rule=to_recurrence_spec(rule),
                    template_task=related[0],
                    existing_dates=existing_dates,
                )
            )

        agg = aggregate_calendar(
            view=view,
            anchor_date=target_anchor,
            today_local=today_local,
            week_starts_on=week_starts_on,
            include_completed=include_completed,
            habits=habit_inputs,
            habit_totals_by_id=habit_totals,
            habit_skipped_by_id=habit_skipped,
            tasks=task_inputs,
            recurrence_templates=rec_templates,
        )

        return CalendarData(
            view=view,
            anchor_date=target_anchor,
            today_local=today_local,
            timezone=tz_name,
            week_starts_on=week_starts_on,
            window_start=agg.window_start,
            window_end=agg.window_end,
            include_completed=include_completed,
            all_day_items=[_to_event_schema(e) for e in agg.all_day_items],
            timed_blocks=[_to_event_schema(e) for e in agg.timed_blocks],
            daily_summaries=[
                CalendarDaySummaryData(
                    date=s.date,
                    total_count=s.total_count,
                    completed_count=s.completed_count,
                    completion_rate=s.completion_rate,
                    habits_count=s.habits_count,
                    tasks_count=s.tasks_count,
                    is_today=s.is_today,
                    is_in_current_month=s.is_in_current_month,
                )
                for s in agg.daily_summaries
            ],
            upcoming_items=[_to_event_schema(e) for e in agg.upcoming_items],
        )
