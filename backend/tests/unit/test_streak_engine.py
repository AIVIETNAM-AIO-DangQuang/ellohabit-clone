from __future__ import annotations

from datetime import date
from decimal import Decimal

from app.modules.analytics.domain.streak_engine import (
    HabitAnalyticsConfig,
    HabitEntryRecord,
    calculate_habit_analytics,
    evaluate_day_progress,
)


def _daily_cfg(
    *,
    start: date = date(2026, 4, 1),
    tracking_type: str = "binary",
    goal_direction: str = "positive",
    target: str = "1",
    frequency_type: str = "every_day",
    schedule_weekdays: tuple[int, ...] = (),
    custom_interval_days: int | None = None,
    archived_date: date | None = None,
) -> HabitAnalyticsConfig:
    return HabitAnalyticsConfig(
        start_date=start,
        tracking_type=tracking_type,  # type: ignore[arg-type]
        goal_direction=goal_direction,  # type: ignore[arg-type]
        target_value=Decimal(target),
        goal_period="daily",
        frequency_type=frequency_type,  # type: ignore[arg-type]
        schedule_weekdays=schedule_weekdays,
        custom_interval_days=custom_interval_days,
        archived_date=archived_date,
    )


def test_daily_binary_streak_with_open_today() -> None:
    cfg = _daily_cfg(start=date(2026, 4, 1))
    entries = [
        HabitEntryRecord(date(2026, 4, 1), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 2), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 3), Decimal("1"), "logged"),
    ]
    # Today (Apr 4) not completed yet -> streak preserved from Apr 1..3
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 4))
    assert res.current_streak == 3
    assert res.longest_streak == 3
    assert res.streak_unit == "day"
    assert res.completion_rate == 100.0
    assert res.today_progress.status == "incomplete"

    # Completing today increments streak to 4
    entries.append(HabitEntryRecord(date(2026, 4, 4), Decimal("1"), "logged"))
    res2 = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 4))
    assert res2.current_streak == 4
    assert res2.longest_streak == 4
    assert res2.today_progress.is_completed is True


def test_numeric_partial_multiple_entries_and_over_target() -> None:
    cfg = _daily_cfg(start=date(2026, 4, 1), tracking_type="count", target="10")
    entries = [
        # Day 1: partial 6/10 -> not completed
        HabitEntryRecord(date(2026, 4, 1), Decimal("4"), "logged"),
        HabitEntryRecord(date(2026, 4, 1), Decimal("2"), "logged"),
        # Day 2: multiple entries summing to 12/10 (over-target) -> completed
        HabitEntryRecord(date(2026, 4, 2), Decimal("7"), "logged"),
        HabitEntryRecord(date(2026, 4, 2), Decimal("5"), "logged"),
        # Day 3 (today): partial 5/10
        HabitEntryRecord(date(2026, 4, 3), Decimal("5"), "logged"),
    ]
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 3))
    assert res.current_streak == 1
    assert res.longest_streak == 1
    assert res.completed_periods == 1
    assert res.scheduled_periods == 2  # Day 1 & Day 2 (Day 3 still open)
    assert res.completion_rate == 50.0
    assert res.daily_record == Decimal("12")
    assert res.daily_record_date == date(2026, 4, 2)
    assert res.today_progress.status == "partial"
    assert res.today_progress.total_amount == Decimal("5")
    assert res.today_progress.progress_ratio == 0.5


def test_missed_day_breaks_streak_and_backfill_stitches_segments() -> None:
    cfg = _daily_cfg(start=date(2026, 4, 1))
    entries = [
        HabitEntryRecord(date(2026, 4, 1), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 2), Decimal("1"), "logged"),
        # Apr 3 missed!
        HabitEntryRecord(date(2026, 4, 4), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 5), Decimal("1"), "logged"),
    ]
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 5))
    assert res.current_streak == 2
    assert res.longest_streak == 2
    assert len(res.streaks_history) == 2
    assert res.completion_rate == 80.0  # 4/5

    # Backfill Apr 3 -> stitches into single 5-day streak!
    entries.append(HabitEntryRecord(date(2026, 4, 3), Decimal("1"), "logged"))
    res_backfilled = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 5))
    assert res_backfilled.current_streak == 5
    assert res_backfilled.longest_streak == 5
    assert len(res_backfilled.streaks_history) == 1
    assert res_backfilled.completion_rate == 100.0


def test_skipped_day_and_rest_day_preserve_streak_without_incrementing() -> None:
    # Mon=0, Wed=2, Fri=4
    cfg = _daily_cfg(
        start=date(2026, 4, 6),  # Mon
        frequency_type="specific_weekdays",
        schedule_weekdays=(0, 2, 4),
    )
    entries = [
        HabitEntryRecord(date(2026, 4, 6), Decimal("1"), "logged"),  # Mon: done
        # Tue Apr 7: rest_day
        HabitEntryRecord(date(2026, 4, 8), Decimal("0"), "skipped"),  # Wed: skipped
        # Thu Apr 9: rest_day
        HabitEntryRecord(date(2026, 4, 10), Decimal("1"), "logged"),  # Fri: done
    ]
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 10))
    assert res.current_streak == 2  # Mon + Fri; Wed skipped does not increment nor break
    assert res.longest_streak == 2
    assert res.completed_periods == 2
    assert res.scheduled_periods == 2
    assert res.completion_rate == 100.0


def test_timezone_grace_window_protects_yesterday_streak() -> None:
    cfg = _daily_cfg(start=date(2026, 4, 1))
    entries = [
        HabitEntryRecord(date(2026, 4, 1), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 2), Decimal("1"), "logged"),
        # Apr 3 missed due to timezone jump forward to Apr 4
    ]
    # Without grace: streak breaks to 0
    no_grace = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 4))
    assert no_grace.current_streak == 0
    assert no_grace.longest_streak == 2

    # With timezone_grace_until_date = Apr 4: Apr 3 gets 1-day grace
    with_grace = calculate_habit_analytics(
        cfg,
        entries,
        today_local=date(2026, 4, 4),
        timezone_grace_until_date=date(2026, 4, 4),
    )
    assert with_grace.current_streak == 2
    assert with_grace.longest_streak == 2


def test_weekly_goal_and_days_per_week_streaks_counted_in_weeks() -> None:
    # Weekly target: 200 pages/week
    weekly_cfg = HabitAnalyticsConfig(
        start_date=date(2026, 4, 6),  # Monday of Week 1
        tracking_type="count",
        goal_direction="positive",
        target_value=Decimal("200"),
        goal_period="weekly",
        frequency_type="every_day",
    )
    weekly_entries = [
        # Week 1 (Apr 6..12): 120 + 90 = 210 >= 200
        HabitEntryRecord(date(2026, 4, 7), Decimal("120"), "logged"),
        HabitEntryRecord(date(2026, 4, 10), Decimal("90"), "logged"),
        # Week 2 (Apr 13..19): 200 >= 200
        HabitEntryRecord(date(2026, 4, 15), Decimal("200"), "logged"),
        # Week 3 (Apr 20..26, current open week): 50/200
        HabitEntryRecord(date(2026, 4, 21), Decimal("50"), "logged"),
    ]
    res = calculate_habit_analytics(
        weekly_cfg,
        weekly_entries,
        today_local=date(2026, 4, 22),
        week_starts_on="monday",
    )
    assert res.streak_unit == "week"
    assert res.current_streak == 2
    assert res.longest_streak == 2
    assert res.completion_rate == 100.0
    assert res.today_progress.total_amount == Decimal("50")
    assert res.today_progress.target_value == Decimal("200")

    # days_per_week: 3 days/week
    dpw_cfg = HabitAnalyticsConfig(
        start_date=date(2026, 4, 6),
        tracking_type="binary",
        goal_direction="positive",
        target_value=Decimal("1"),
        goal_period="daily",
        frequency_type="days_per_week",
        schedule_days_per_week=3,
    )
    dpw_entries = [
        HabitEntryRecord(date(2026, 4, 6), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 8), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 11), Decimal("1"), "logged"),  # Week 1: 3/3
        HabitEntryRecord(date(2026, 4, 13), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 14), Decimal("1"), "logged"),  # Week 2: 2/3 -> miss
        HabitEntryRecord(date(2026, 4, 20), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 21), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 22), Decimal("1"), "logged"),  # Week 3: 3/3
    ]
    res_dpw = calculate_habit_analytics(
        dpw_cfg,
        dpw_entries,
        today_local=date(2026, 4, 22),
        week_starts_on="monday",
    )
    assert res_dpw.streak_unit == "week"
    assert res_dpw.current_streak == 1
    assert res_dpw.longest_streak == 1
    assert res_dpw.today_progress.total_amount == Decimal("3")
    assert res_dpw.today_progress.is_completed is True


def test_monthly_goal_streak_counted_in_months() -> None:
    cfg = HabitAnalyticsConfig(
        start_date=date(2026, 1, 1),
        tracking_type="count",
        goal_direction="positive",
        target_value=Decimal("10"),
        goal_period="monthly",
        frequency_type="every_day",
    )
    entries = [
        HabitEntryRecord(date(2026, 1, 10), Decimal("10"), "logged"),
        HabitEntryRecord(date(2026, 2, 15), Decimal("12"), "logged"),
        HabitEntryRecord(date(2026, 3, 5), Decimal("4"), "logged"),  # Mar still open
    ]
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 3, 10))
    assert res.streak_unit == "month"
    assert res.current_streak == 2
    assert res.longest_streak == 2
    assert res.monthly_record == Decimal("12")


def test_reduce_goal_exceeded_vs_achieved() -> None:
    cfg = _daily_cfg(
        start=date(2026, 4, 1),
        tracking_type="count",
        goal_direction="reduce",
        target="2",
    )
    entries = [
        HabitEntryRecord(date(2026, 4, 1), Decimal("1"), "logged"),  # <= 2 achieved
        HabitEntryRecord(date(2026, 4, 2), Decimal("3"), "logged"),  # > 2 exceeded -> breaks
        HabitEntryRecord(date(2026, 4, 3), Decimal("2"), "logged"),  # <= 2 achieved
        HabitEntryRecord(date(2026, 4, 4), Decimal("4"), "logged"),  # today exceeded!
    ]
    res = calculate_habit_analytics(cfg, entries, today_local=date(2026, 4, 4))
    assert res.today_progress.is_exceeded is True
    assert res.today_progress.status == "exceeded"
    assert res.current_streak == 0  # Exceeding today immediately breaks streak
    assert res.longest_streak == 1


def test_archived_habit_freezes_stats_and_unarchive_resets_missed_streak() -> None:
    entries = [
        HabitEntryRecord(date(2026, 4, 1), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 2), Decimal("1"), "logged"),
        HabitEntryRecord(date(2026, 4, 3), Decimal("1"), "logged"),
    ]
    # Archived Apr 3, viewed Apr 10 -> current_streak = 0, longest_streak = 3, rate frozen 100%
    archived_cfg = _daily_cfg(start=date(2026, 4, 1), archived_date=date(2026, 4, 3))
    archived_res = calculate_habit_analytics(archived_cfg, entries, today_local=date(2026, 4, 10))
    assert archived_res.current_streak == 0
    assert archived_res.longest_streak == 3
    assert archived_res.completion_rate == 100.0

    # Unarchived on Apr 10 -> days Apr 4..9 missed -> current_streak = 0, longest_streak still 3
    unarchived_cfg = _daily_cfg(start=date(2026, 4, 1), archived_date=None)
    unarchived_res = calculate_habit_analytics(
        unarchived_cfg, entries, today_local=date(2026, 4, 10)
    )
    assert unarchived_res.current_streak == 0
    assert unarchived_res.longest_streak == 3
    assert unarchived_res.completed_periods == 3
    assert unarchived_res.scheduled_periods == 9


def test_zero_entries_and_all_timeframes_no_division_by_zero() -> None:
    cfg = _daily_cfg(start=date(2026, 4, 10))
    for tf in ("day", "week", "month", "year", "all"):
        res = calculate_habit_analytics(
            cfg,
            [],
            today_local=date(2026, 4, 10),
            timeframe=tf,  # type: ignore[arg-type]
        )
        assert res.current_streak == 0
        assert res.longest_streak == 0
        assert res.completion_rate == 0.0
        assert len(res.chart_points) >= 1

    out = evaluate_day_progress(
        cfg, date(2026, 4, 1), Decimal("0"), False, today_local=date(2026, 4, 10)
    )
    assert out.status == "out_of_range"
