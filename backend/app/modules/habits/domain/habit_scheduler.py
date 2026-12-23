from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Literal

GoalPeriod = Literal["daily", "weekly", "monthly", "yearly"]
FrequencyType = Literal["every_day", "specific_weekdays", "days_per_week", "custom_interval"]
WeekStartsOn = Literal["monday", "sunday"]


@dataclass(frozen=True)
class HabitScheduleSpec:
    """Framework-agnostic schedule specification consumed by pure domain functions."""

    start_date: date
    goal_period: GoalPeriod
    frequency_type: FrequencyType
    schedule_weekdays: tuple[int, ...] = ()
    schedule_days_per_week: int | None = None
    custom_interval_days: int | None = None


def is_scheduled_on(schedule: HabitScheduleSpec, target_date: date) -> bool:
    """Return True if a habit is scheduled to be performed on `target_date`.

    For weekly/monthly/yearly goals and `days_per_week` habits, the habit is active
    every day of the period from `start_date` onward.
    """
    if target_date < schedule.start_date:
        return False

    if schedule.goal_period in ("weekly", "monthly", "yearly"):
        return True

    if schedule.frequency_type == "every_day":
        return True

    if schedule.frequency_type == "days_per_week":
        return True

    if schedule.frequency_type == "specific_weekdays":
        # Python weekday(): 0=Monday .. 6=Sunday
        return target_date.weekday() in schedule.schedule_weekdays

    if schedule.frequency_type == "custom_interval":
        interval = schedule.custom_interval_days or 2
        delta_days = (target_date - schedule.start_date).days
        return delta_days % interval == 0

    return False


def get_week_bounds(
    target_date: date,
    week_starts_on: WeekStartsOn = "monday",
) -> tuple[date, date]:
    """Return inclusive `(week_start, week_end)` respecting `monday` or `sunday` start."""
    dow = target_date.weekday()  # 0=Mon .. 6=Sun
    offset = dow if week_starts_on == "monday" else (dow + 1) % 7
    start = target_date - timedelta(days=offset)
    return start, start + timedelta(days=6)


def get_month_bounds(target_date: date) -> tuple[date, date]:
    """Return inclusive `(first_day, last_day)` of the calendar month (leap-year safe)."""
    last_day = calendar.monthrange(target_date.year, target_date.month)[1]
    return date(target_date.year, target_date.month, 1), date(
        target_date.year, target_date.month, last_day
    )


def get_year_bounds(target_date: date) -> tuple[date, date]:
    """Return inclusive `(Jan 1, Dec 31)` of the calendar year."""
    return date(target_date.year, 1, 1), date(target_date.year, 12, 31)


def get_period_bounds(
    period: GoalPeriod,
    target_date: date,
    week_starts_on: WeekStartsOn = "monday",
) -> tuple[date, date]:
    """Return inclusive `(period_start, period_end)` for any supported GoalPeriod."""
    if period == "daily":
        return target_date, target_date
    if period == "weekly":
        return get_week_bounds(target_date, week_starts_on)
    if period == "monthly":
        return get_month_bounds(target_date)
    return get_year_bounds(target_date)


def iter_period_bounds(
    period: GoalPeriod,
    start_date: date,
    end_date: date,
    week_starts_on: WeekStartsOn = "monday",
) -> list[tuple[date, date]]:
    """Generate ordered inclusive `(start, end)` period tuples over `[start_date, end_date]`."""
    if end_date < start_date:
        return []

    bounds: list[tuple[date, date]] = []
    cursor = start_date
    while cursor <= end_date:
        p_start, p_end = get_period_bounds(period, cursor, week_starts_on)
        bounds.append((p_start, p_end))
        cursor = p_end + timedelta(days=1)
    return bounds
