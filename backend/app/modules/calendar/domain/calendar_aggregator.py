from __future__ import annotations

import datetime as dt
import uuid
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal
from typing import Literal

from app.modules.analytics.domain.streak_engine import (
    HabitAnalyticsConfig,
    evaluate_day_progress,
)
from app.modules.habits.domain.habit_scheduler import (
    HabitScheduleSpec,
    WeekStartsOn,
    get_month_bounds,
    get_week_bounds,
    is_scheduled_on,
)
from app.modules.tasks.domain.recurrence_engine import RecurrenceRuleSpec, project_occurrences

CalendarView = Literal["day", "week", "month"]


@dataclass(frozen=True)
class CalendarHabitInput:
    id: uuid.UUID
    name: str
    description: str | None
    icon: str
    color: str
    unit: str
    config: HabitAnalyticsConfig
    schedule: HabitScheduleSpec
    reminder_slots: tuple[tuple[dt.time, tuple[int, ...]], ...] = ()


@dataclass(frozen=True)
class CalendarTaskInput:
    id: uuid.UUID
    recurrence_id: uuid.UUID | None
    title: str
    description: str | None
    category: str | None
    color: str
    priority: str
    due_date: dt.date
    end_date: dt.date | None
    due_time: dt.time | None
    end_time: dt.time | None
    occurrence_date: dt.date | None
    status: str


@dataclass(frozen=True)
class CalendarRecurrenceTemplate:
    recurrence_id: uuid.UUID
    rule: RecurrenceRuleSpec
    template_task: CalendarTaskInput
    existing_dates: frozenset[dt.date]


@dataclass(frozen=True)
class AggregatedCalendarEvent:
    id: str
    kind: Literal["habit", "task"]
    source_id: uuid.UUID
    title: str
    description: str | None
    date: dt.date
    span_start_date: dt.date
    span_end_date: dt.date
    is_multi_day: bool
    is_all_day: bool
    start_time: dt.time | None
    end_time: dt.time | None
    color: str
    icon: str
    status: str
    is_completed: bool
    is_overdue: bool
    is_virtual: bool
    priority: str | None
    category: str | None
    progress_text: str | None
    recurrence_id: uuid.UUID | None


@dataclass(frozen=True)
class AggregatedDaySummary:
    date: dt.date
    total_count: int
    completed_count: int
    completion_rate: float
    habits_count: int
    tasks_count: int
    is_today: bool
    is_in_current_month: bool


@dataclass(frozen=True)
class AggregatedCalendarResult:
    window_start: dt.date
    window_end: dt.date
    all_day_items: list[AggregatedCalendarEvent]
    timed_blocks: list[AggregatedCalendarEvent]
    daily_summaries: list[AggregatedDaySummary]
    upcoming_items: list[AggregatedCalendarEvent]


def compute_calendar_window(
    view: CalendarView,
    anchor_date: dt.date,
    week_starts_on: WeekStartsOn = "monday",
) -> tuple[dt.date, dt.date]:
    """Return inclusive `(window_start, window_end)` for day, week, or full month grid."""
    if view == "day":
        return anchor_date, anchor_date
    if view == "week":
        return get_week_bounds(anchor_date, week_starts_on)
    m_start, m_end = get_month_bounds(anchor_date)
    grid_start, _ = get_week_bounds(m_start, week_starts_on)
    _, grid_end = get_week_bounds(m_end, week_starts_on)
    return grid_start, grid_end


def _default_end_time(start_time: dt.time) -> dt.time:
    total_min = start_time.hour * 60 + start_time.minute + 30
    if total_min >= 24 * 60:
        return dt.time(23, 59)
    return dt.time(total_min // 60, total_min % 60)


def aggregate_calendar(
    *,
    view: CalendarView,
    anchor_date: dt.date,
    today_local: dt.date,
    week_starts_on: WeekStartsOn,
    include_completed: bool,
    habits: list[CalendarHabitInput],
    habit_totals_by_id: dict[uuid.UUID, dict[dt.date, Decimal]],
    habit_skipped_by_id: dict[uuid.UUID, set[dt.date]],
    tasks: list[CalendarTaskInput],
    recurrence_templates: list[CalendarRecurrenceTemplate],
) -> AggregatedCalendarResult:
    """Pure Calendar Aggregator merging habits, tasks, multi-day spans, and virtual recurrences."""
    window_start, window_end = compute_calendar_window(view, anchor_date, week_starts_on)
    all_day_items: list[AggregatedCalendarEvent] = []
    timed_blocks: list[AggregatedCalendarEvent] = []

    day_total: dict[dt.date, int] = defaultdict(int)
    day_completed: dict[dt.date, int] = defaultdict(int)
    day_habits_count: dict[dt.date, int] = defaultdict(int)
    day_tasks_count: dict[dt.date, int] = defaultdict(int)

    # 1. Materialized tasks (including multi-day spans [due_date..end_date])
    for task in tasks:
        span_start = task.due_date
        span_end = task.end_date or task.due_date
        is_multi_day = span_end > span_start
        is_completed = task.status == "completed"
        is_overdue = task.status == "pending" and span_end < today_local

        cursor = max(span_start, window_start)
        last = min(span_end, window_end)
        while cursor <= last:
            if task.status != "wont_do":
                day_total[cursor] += 1
                day_tasks_count[cursor] += 1
                if is_completed:
                    day_completed[cursor] += 1

            if include_completed or not is_completed:
                is_timed = task.due_time is not None and not is_multi_day
                evt = AggregatedCalendarEvent(
                    id=f"task:{task.id}:{cursor.isoformat()}",
                    kind="task",
                    source_id=task.id,
                    title=task.title,
                    description=task.description,
                    date=cursor,
                    span_start_date=span_start,
                    span_end_date=span_end,
                    is_multi_day=is_multi_day,
                    is_all_day=not is_timed,
                    start_time=task.due_time if is_timed else None,
                    end_time=(
                        (task.end_time or _default_end_time(task.due_time))
                        if is_timed and task.due_time is not None
                        else None
                    ),
                    color=task.color,
                    icon="check-square",
                    status=task.status,
                    is_completed=is_completed,
                    is_overdue=is_overdue,
                    is_virtual=False,
                    priority=task.priority,
                    category=task.category,
                    progress_text=None,
                    recurrence_id=task.recurrence_id,
                )
                if is_timed:
                    timed_blocks.append(evt)
                else:
                    all_day_items.append(evt)
            cursor += dt.timedelta(days=1)

    # 2. Virtual recurring task projections (never persisted to DB)
    for rec_tpl in recurrence_templates:
        tpl = rec_tpl.template_task
        span_days = (tpl.end_date - tpl.due_date).days if tpl.end_date is not None else 0
        projected = project_occurrences(
            rec_tpl.rule,
            set(rec_tpl.existing_dates),
            window_start - dt.timedelta(days=span_days),
            window_end,
        )
        for occ_date in projected:
            span_start = occ_date
            span_end = occ_date + dt.timedelta(days=span_days)
            is_multi_day = span_days > 0
            cursor = max(span_start, window_start)
            last = min(span_end, window_end)
            while cursor <= last:
                day_total[cursor] += 1
                day_tasks_count[cursor] += 1
                is_timed = tpl.due_time is not None and not is_multi_day
                evt = AggregatedCalendarEvent(
                    id=f"virtual_task:{rec_tpl.recurrence_id}:{occ_date.isoformat()}:{cursor.isoformat()}",
                    kind="task",
                    source_id=tpl.id,
                    title=tpl.title,
                    description=tpl.description,
                    date=cursor,
                    span_start_date=span_start,
                    span_end_date=span_end,
                    is_multi_day=is_multi_day,
                    is_all_day=not is_timed,
                    start_time=tpl.due_time if is_timed else None,
                    end_time=(
                        (tpl.end_time or _default_end_time(tpl.due_time))
                        if is_timed and tpl.due_time is not None
                        else None
                    ),
                    color=tpl.color,
                    icon="repeat",
                    status="pending",
                    is_completed=False,
                    is_overdue=False,
                    is_virtual=True,
                    priority=tpl.priority,
                    category=tpl.category,
                    progress_text="Lặp lại (dự kiến)",
                    recurrence_id=rec_tpl.recurrence_id,
                )
                if is_timed:
                    timed_blocks.append(evt)
                else:
                    all_day_items.append(evt)
                cursor += dt.timedelta(days=1)

    # 3. Scheduled habits across the calendar window
    cursor = window_start
    while cursor <= window_end:
        dow = cursor.weekday()
        for h in habits:
            if not is_scheduled_on(h.schedule, cursor):
                continue
            totals = habit_totals_by_id.get(h.id, {})
            skipped = habit_skipped_by_id.get(h.id, set())
            day_amt = totals.get(cursor, Decimal("0"))
            is_skip = cursor in skipped

            if cursor <= today_local:
                day_eval = evaluate_day_progress(
                    h.config,
                    cursor,
                    day_amt,
                    is_skip,
                    today_local=today_local,
                )
                h_status = day_eval.status
                h_completed = day_eval.is_completed
            else:
                h_status = "incomplete"
                h_completed = False

            if h_status != "skipped":
                day_total[cursor] += 1
                day_habits_count[cursor] += 1
                if h_completed:
                    day_completed[cursor] += 1

            if not include_completed and h_completed:
                continue

            progress_label = (
                "Đã bỏ qua"
                if h_status == "skipped"
                else (
                    "Đã hoàn thành"
                    if h.config.tracking_type == "binary" and h_completed
                    else f"{float(day_amt):g} / {float(h.config.target_value):g} {h.unit}"
                )
            )
            matching_reminders = [
                rem_time for rem_time, weekdays in h.reminder_slots if dow in weekdays
            ]
            if matching_reminders:
                for rem_time in matching_reminders:
                    timed_blocks.append(
                        AggregatedCalendarEvent(
                            id=f"habit:{h.id}:{cursor.isoformat()}:{rem_time.strftime('%H%M')}",
                            kind="habit",
                            source_id=h.id,
                            title=h.name,
                            description=h.description,
                            date=cursor,
                            span_start_date=cursor,
                            span_end_date=cursor,
                            is_multi_day=False,
                            is_all_day=False,
                            start_time=rem_time,
                            end_time=_default_end_time(rem_time),
                            color=h.color,
                            icon=h.icon,
                            status=h_status,
                            is_completed=h_completed,
                            is_overdue=False,
                            is_virtual=False,
                            priority=None,
                            category=None,
                            progress_text=progress_label,
                            recurrence_id=None,
                        )
                    )
            else:
                all_day_items.append(
                    AggregatedCalendarEvent(
                        id=f"habit:{h.id}:{cursor.isoformat()}",
                        kind="habit",
                        source_id=h.id,
                        title=h.name,
                        description=h.description,
                        date=cursor,
                        span_start_date=cursor,
                        span_end_date=cursor,
                        is_multi_day=False,
                        is_all_day=True,
                        start_time=None,
                        end_time=None,
                        color=h.color,
                        icon=h.icon,
                        status=h_status,
                        is_completed=h_completed,
                        is_overdue=False,
                        is_virtual=False,
                        priority=None,
                        category=None,
                        progress_text=progress_label,
                        recurrence_id=None,
                    )
                )
        cursor += dt.timedelta(days=1)

    # 4. Daily summaries across every day in [window_start, window_end]
    daily_summaries: list[AggregatedDaySummary] = []
    cursor = window_start
    while cursor <= window_end:
        tot = day_total[cursor]
        comp = day_completed[cursor]
        rate = round((comp / tot) * 100.0, 1) if tot > 0 else 0.0
        daily_summaries.append(
            AggregatedDaySummary(
                date=cursor,
                total_count=tot,
                completed_count=comp,
                completion_rate=rate,
                habits_count=day_habits_count[cursor],
                tasks_count=day_tasks_count[cursor],
                is_today=cursor == today_local,
                is_in_current_month=cursor.month == anchor_date.month,
            )
        )
        cursor += dt.timedelta(days=1)

    # Sort deterministically
    all_day_items.sort(key=lambda e: (e.date, 0 if e.kind == "task" else 1, e.title.lower()))
    timed_blocks.sort(
        key=lambda e: (e.date, e.start_time or dt.time(0, 0), e.title.lower()),
    )

    # Upcoming incomplete activities from today_local onward within window
    upcoming_pool = [
        e
        for e in (*timed_blocks, *all_day_items)
        if e.date >= today_local and not e.is_completed and e.status != "skipped"
    ]
    upcoming_pool.sort(
        key=lambda e: (e.date, e.start_time or dt.time(23, 59), 0 if e.kind == "task" else 1),
    )

    return AggregatedCalendarResult(
        window_start=window_start,
        window_end=window_end,
        all_day_items=all_day_items,
        timed_blocks=timed_blocks,
        daily_summaries=daily_summaries,
        upcoming_items=upcoming_pool[:12],
    )
