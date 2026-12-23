from __future__ import annotations

from datetime import date

from app.modules.tasks.domain.recurrence_engine import (
    RecurrenceRuleSpec,
    compute_next_occurrence,
    project_occurrences,
)


def test_daily_and_custom_interval_fixed_schedule() -> None:
    daily = RecurrenceRuleSpec(recurrence_type="daily", anchor_date=date(2026, 4, 1))
    assert compute_next_occurrence(daily, date(2026, 4, 1)) == date(2026, 4, 2)

    every_3 = RecurrenceRuleSpec(
        recurrence_type="custom_interval",
        anchor_date=date(2026, 4, 1),
        interval_value=3,
    )
    assert compute_next_occurrence(every_3, date(2026, 4, 1)) == date(2026, 4, 4)
    # Completed late on Apr 8 -> skips missed Apr 4 & Apr 7, lands on Apr 10 (fixed anchor!)
    assert compute_next_occurrence(every_3, date(2026, 4, 1), today_local=date(2026, 4, 8)) == date(
        2026, 4, 10
    )


def test_weekly_and_custom_weekdays_across_month_and_year_boundaries() -> None:
    weekly = RecurrenceRuleSpec(recurrence_type="weekly", anchor_date=date(2026, 12, 28))
    # Crosses year boundary Dec 28, 2026 -> Jan 4, 2027
    assert compute_next_occurrence(weekly, date(2026, 12, 28)) == date(2027, 1, 4)

    # Mon=0, Wed=2, Fri=4
    weekdays_rule = RecurrenceRuleSpec(
        recurrence_type="custom_weekdays",
        anchor_date=date(2026, 4, 6),  # Mon
        weekdays=(0, 2, 4),
    )
    assert compute_next_occurrence(weekdays_rule, date(2026, 4, 6)) == date(2026, 4, 8)  # Wed
    assert compute_next_occurrence(weekdays_rule, date(2026, 4, 8)) == date(2026, 4, 10)  # Fri
    assert compute_next_occurrence(weekdays_rule, date(2026, 4, 10)) == date(2026, 4, 13)  # Mon


def test_monthly_day_clamping_and_leap_year_boundaries() -> None:
    # Jan 31 -> Feb 28 (2026 non-leap), then Mar 31, Apr 30!
    monthly_31 = RecurrenceRuleSpec(
        recurrence_type="monthly",
        anchor_date=date(2026, 1, 31),
        day_of_month=31,
    )
    assert compute_next_occurrence(monthly_31, date(2026, 1, 31)) == date(2026, 2, 28)
    assert compute_next_occurrence(monthly_31, date(2026, 2, 28)) == date(2026, 3, 31)
    assert compute_next_occurrence(monthly_31, date(2026, 3, 31)) == date(2026, 4, 30)

    # Leap year 2024: Jan 31 -> Feb 29!
    leap_monthly = RecurrenceRuleSpec(
        recurrence_type="monthly",
        anchor_date=date(2024, 1, 31),
        day_of_month=31,
    )
    assert compute_next_occurrence(leap_monthly, date(2024, 1, 31)) == date(2024, 2, 29)


def test_yearly_leap_day_feb_29_clamping() -> None:
    yearly_leap = RecurrenceRuleSpec(recurrence_type="yearly", anchor_date=date(2024, 2, 29))
    assert compute_next_occurrence(yearly_leap, date(2024, 2, 29)) == date(2025, 2, 28)
    assert compute_next_occurrence(yearly_leap, date(2027, 2, 28)) == date(2028, 2, 29)


def test_end_conditions_on_date_and_after_count() -> None:
    on_date_rule = RecurrenceRuleSpec(
        recurrence_type="daily",
        anchor_date=date(2026, 4, 1),
        end_type="on_date",
        end_date=date(2026, 4, 3),
    )
    assert compute_next_occurrence(on_date_rule, date(2026, 4, 2)) == date(2026, 4, 3)
    assert compute_next_occurrence(on_date_rule, date(2026, 4, 3)) is None

    count_rule = RecurrenceRuleSpec(
        recurrence_type="weekly",
        anchor_date=date(2026, 4, 1),
        end_type="after_count",
        max_occurrences=3,
        occurrences_generated=3,
    )
    assert compute_next_occurrence(count_rule, date(2026, 4, 15)) is None


def test_project_occurrences_excludes_materialized_dates() -> None:
    rule = RecurrenceRuleSpec(recurrence_type="weekly", anchor_date=date(2026, 4, 6))
    existing = {date(2026, 4, 6), date(2026, 4, 13)}
    projected = project_occurrences(rule, existing, date(2026, 4, 1), date(2026, 4, 30))
    assert projected == [date(2026, 4, 20), date(2026, 4, 27)]
