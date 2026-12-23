from __future__ import annotations

from datetime import date

from app.modules.habits.domain.habit_scheduler import (
    HabitScheduleSpec,
    get_month_bounds,
    get_period_bounds,
    get_week_bounds,
    get_year_bounds,
    is_scheduled_on,
    iter_period_bounds,
)


def test_every_day_schedule_respects_start_date() -> None:
    spec = HabitScheduleSpec(
        start_date=date(2026, 4, 10),
        goal_period="daily",
        frequency_type="every_day",
    )
    assert is_scheduled_on(spec, date(2026, 4, 9)) is False
    assert is_scheduled_on(spec, date(2026, 4, 10)) is True
    assert is_scheduled_on(spec, date(2026, 4, 15)) is True


def test_specific_weekdays_schedule() -> None:
    # Mon=0, Wed=2, Fri=4
    spec = HabitScheduleSpec(
        start_date=date(2026, 4, 6),  # Monday
        goal_period="daily",
        frequency_type="specific_weekdays",
        schedule_weekdays=(0, 2, 4),
    )
    assert is_scheduled_on(spec, date(2026, 4, 6)) is True  # Mon
    assert is_scheduled_on(spec, date(2026, 4, 7)) is False  # Tue
    assert is_scheduled_on(spec, date(2026, 4, 8)) is True  # Wed
    assert is_scheduled_on(spec, date(2026, 4, 9)) is False  # Thu
    assert is_scheduled_on(spec, date(2026, 4, 10)) is True  # Fri
    assert is_scheduled_on(spec, date(2026, 4, 11)) is False  # Sat
    assert is_scheduled_on(spec, date(2026, 4, 12)) is False  # Sun


def test_days_per_week_and_weekly_monthly_yearly_active_every_day_from_start() -> None:
    days_per_week = HabitScheduleSpec(
        start_date=date(2026, 4, 1),
        goal_period="daily",
        frequency_type="days_per_week",
        schedule_days_per_week=3,
    )
    monthly = HabitScheduleSpec(
        start_date=date(2026, 4, 1),
        goal_period="monthly",
        frequency_type="every_day",
    )
    assert is_scheduled_on(days_per_week, date(2026, 3, 31)) is False
    assert is_scheduled_on(days_per_week, date(2026, 4, 4)) is True
    assert is_scheduled_on(monthly, date(2026, 4, 20)) is True


def test_custom_interval_every_n_days() -> None:
    spec = HabitScheduleSpec(
        start_date=date(2026, 4, 1),
        goal_period="daily",
        frequency_type="custom_interval",
        custom_interval_days=3,
    )
    assert is_scheduled_on(spec, date(2026, 4, 1)) is True  # +0
    assert is_scheduled_on(spec, date(2026, 4, 2)) is False  # +1
    assert is_scheduled_on(spec, date(2026, 4, 3)) is False  # +2
    assert is_scheduled_on(spec, date(2026, 4, 4)) is True  # +3
    assert is_scheduled_on(spec, date(2026, 4, 7)) is True  # +6


def test_week_bounds_monday_vs_sunday_start() -> None:
    # 2026-04-08 is Wednesday
    assert get_week_bounds(date(2026, 4, 8), "monday") == (date(2026, 4, 6), date(2026, 4, 12))
    assert get_week_bounds(date(2026, 4, 8), "sunday") == (date(2026, 4, 5), date(2026, 4, 11))
    # Sunday itself
    assert get_week_bounds(date(2026, 4, 12), "monday") == (date(2026, 4, 6), date(2026, 4, 12))
    assert get_week_bounds(date(2026, 4, 12), "sunday") == (date(2026, 4, 12), date(2026, 4, 18))


def test_month_and_year_bounds_including_leap_year() -> None:
    assert get_month_bounds(date(2024, 2, 15)) == (date(2024, 2, 1), date(2024, 2, 29))
    assert get_month_bounds(date(2026, 2, 15)) == (date(2026, 2, 1), date(2026, 2, 28))
    assert get_year_bounds(date(2026, 7, 1)) == (date(2026, 1, 1), date(2026, 12, 31))
    assert get_period_bounds("daily", date(2026, 4, 10)) == (date(2026, 4, 10), date(2026, 4, 10))


def test_iter_period_bounds_weekly_and_monthly() -> None:
    weeks = iter_period_bounds("weekly", date(2026, 4, 8), date(2026, 4, 22), "monday")
    assert weeks == [
        (date(2026, 4, 6), date(2026, 4, 12)),
        (date(2026, 4, 13), date(2026, 4, 19)),
        (date(2026, 4, 20), date(2026, 4, 26)),
    ]
    months = iter_period_bounds("monthly", date(2026, 1, 15), date(2026, 3, 2))
    assert months == [
        (date(2026, 1, 1), date(2026, 1, 31)),
        (date(2026, 2, 1), date(2026, 2, 28)),
        (date(2026, 3, 1), date(2026, 3, 31)),
    ]
    assert iter_period_bounds("daily", date(2026, 4, 10), date(2026, 4, 9)) == []
