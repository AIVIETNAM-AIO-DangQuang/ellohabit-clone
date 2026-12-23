from __future__ import annotations

from collections import defaultdict
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal
from typing import Literal

from app.modules.habits.domain.habit_scheduler import (
    FrequencyType,
    GoalPeriod,
    HabitScheduleSpec,
    WeekStartsOn,
    get_period_bounds,
    is_scheduled_on,
    iter_period_bounds,
)

GoalDirection = Literal["positive", "reduce"]
StreakUnit = Literal["day", "week", "month", "year"]
DayEvalStatus = Literal[
    "completed",
    "partial",
    "incomplete",
    "exceeded",
    "skipped",
    "rest_day",
    "out_of_range",
]


@dataclass(frozen=True)
class HabitAnalyticsConfig:
    """Pure input snapshot describing a habit for deterministic streak & stats calculation."""

    start_date: date
    tracking_type: Literal["binary", "count"]
    goal_direction: GoalDirection
    target_value: Decimal
    goal_period: GoalPeriod
    frequency_type: FrequencyType
    schedule_weekdays: tuple[int, ...] = ()
    schedule_days_per_week: int | None = None
    custom_interval_days: int | None = None
    archived_date: date | None = None


@dataclass(frozen=True)
class HabitEntryRecord:
    """Minimal pure representation of a single habit_entries row."""

    entry_date: date
    amount: Decimal
    status: Literal["logged", "skipped"]


@dataclass(frozen=True)
class StreakSegment:
    start_date: date
    end_date: date
    length: int


@dataclass(frozen=True)
class PeriodProgress:
    period_start: date
    period_end: date
    total_amount: Decimal
    target_value: Decimal
    progress_ratio: float
    is_completed: bool
    is_exceeded: bool
    is_skipped: bool
    status: DayEvalStatus


@dataclass(frozen=True)
class ChartPoint:
    label: str
    date_key: date
    value: Decimal
    completed: bool


@dataclass(frozen=True)
class HabitAnalyticsResult:
    current_streak: int
    longest_streak: int
    streak_unit: StreakUnit
    completion_rate: float
    completed_periods: int
    scheduled_periods: int
    total_amount: Decimal
    average_per_period: Decimal
    daily_record: Decimal
    daily_record_date: date | None
    weekly_record: Decimal
    monthly_record: Decimal
    streaks_history: list[StreakSegment]
    today_progress: PeriodProgress
    chart_points: list[ChartPoint]


def _to_schedule_spec(cfg: HabitAnalyticsConfig) -> HabitScheduleSpec:
    return HabitScheduleSpec(
        start_date=cfg.start_date,
        goal_period=cfg.goal_period,
        frequency_type=cfg.frequency_type,
        schedule_weekdays=cfg.schedule_weekdays,
        schedule_days_per_week=cfg.schedule_days_per_week,
        custom_interval_days=cfg.custom_interval_days,
    )


def _group_entries_by_date(
    entries: list[HabitEntryRecord],
) -> tuple[dict[date, Decimal], set[date]]:
    totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    skipped: set[date] = set()
    for entry in entries:
        if entry.status == "skipped":
            skipped.add(entry.entry_date)
        else:
            totals[entry.entry_date] += entry.amount
    return totals, skipped


def evaluate_day_progress(
    cfg: HabitAnalyticsConfig,
    target_date: date,
    day_total: Decimal,
    is_skipped: bool,
    *,
    today_local: date,
) -> PeriodProgress:
    """Evaluate completion status of a single day for a daily-goal habit."""
    schedule = _to_schedule_spec(cfg)
    if target_date < cfg.start_date or target_date > today_local:
        return PeriodProgress(
            period_start=target_date,
            period_end=target_date,
            total_amount=day_total,
            target_value=cfg.target_value,
            progress_ratio=0.0,
            is_completed=False,
            is_exceeded=False,
            is_skipped=False,
            status="out_of_range",
        )

    if is_skipped:
        return PeriodProgress(
            period_start=target_date,
            period_end=target_date,
            total_amount=Decimal("0"),
            target_value=cfg.target_value,
            progress_ratio=0.0,
            is_completed=False,
            is_exceeded=False,
            is_skipped=True,
            status="skipped",
        )

    if not is_scheduled_on(schedule, target_date):
        return PeriodProgress(
            period_start=target_date,
            period_end=target_date,
            total_amount=day_total,
            target_value=cfg.target_value,
            progress_ratio=float(min(Decimal("1"), day_total / cfg.target_value)),
            is_completed=False,
            is_exceeded=False,
            is_skipped=False,
            status="rest_day",
        )

    ratio = float(min(Decimal("1"), day_total / cfg.target_value)) if cfg.target_value > 0 else 0.0
    if cfg.goal_direction == "positive":
        completed = day_total >= cfg.target_value
        status: DayEvalStatus = (
            "completed" if completed else ("partial" if day_total > 0 else "incomplete")
        )
        return PeriodProgress(
            period_start=target_date,
            period_end=target_date,
            total_amount=day_total,
            target_value=cfg.target_value,
            progress_ratio=ratio,
            is_completed=completed,
            is_exceeded=False,
            is_skipped=False,
            status=status,
        )

    # Reduce goal: <= target_value is within limit; > target_value is exceeded
    exceeded = day_total > cfg.target_value
    completed = not exceeded and target_date < today_local
    status_reduce: DayEvalStatus = (
        "exceeded" if exceeded else ("completed" if completed else "partial")
    )
    return PeriodProgress(
        period_start=target_date,
        period_end=target_date,
        total_amount=day_total,
        target_value=cfg.target_value,
        progress_ratio=ratio,
        is_completed=completed,
        is_exceeded=exceeded,
        is_skipped=False,
        status=status_reduce,
    )


def _streak_evaluation_unit(cfg: HabitAnalyticsConfig) -> StreakUnit:
    if cfg.goal_period == "weekly" or cfg.frequency_type == "days_per_week":
        return "week"
    if cfg.goal_period == "monthly":
        return "month"
    if cfg.goal_period == "yearly":
        return "year"
    return "day"


def calculate_habit_analytics(
    cfg: HabitAnalyticsConfig,
    entries: list[HabitEntryRecord],
    *,
    today_local: date,
    week_starts_on: WeekStartsOn = "monday",
    timezone_grace_until_date: date | None = None,
    timeframe: Literal["day", "week", "month", "year", "all"] = "month",
    anchor_date: date | None = None,
) -> HabitAnalyticsResult:
    """Pure O(D) Streak & Analytics Engine (spec.md FR-06, BR-06.1..BR-06.4, plan.md §9).

    Never depends on database sessions or FastAPI controllers.
    """
    totals_by_date, skipped_dates = _group_entries_by_date(entries)
    streak_unit = _streak_evaluation_unit(cfg)
    effective_end = (
        min(today_local, cfg.archived_date) if cfg.archived_date is not None else today_local
    )
    grace_prev_day: date | None = (
        today_local - timedelta(days=1)
        if timezone_grace_until_date is not None and today_local <= timezone_grace_until_date
        else None
    )

    streaks_history: list[StreakSegment] = []
    running = 0
    longest = 0
    seg_start: date | None = None
    seg_end: date | None = None
    completed_periods = 0
    scheduled_periods = 0

    def _close_segment() -> None:
        nonlocal running, seg_start, seg_end
        if running > 0 and seg_start is not None and seg_end is not None:
            streaks_history.append(
                StreakSegment(start_date=seg_start, end_date=seg_end, length=running)
            )
        running = 0
        seg_start = None
        seg_end = None

    if effective_end >= cfg.start_date:
        if streak_unit == "day":
            cursor = cfg.start_date
            while cursor <= effective_end:
                day_eval = evaluate_day_progress(
                    cfg,
                    cursor,
                    totals_by_date.get(cursor, Decimal("0")),
                    cursor in skipped_dates,
                    today_local=today_local,
                )
                if day_eval.status in ("skipped", "rest_day"):
                    cursor += timedelta(days=1)
                    continue

                if day_eval.is_completed:
                    scheduled_periods += 1
                    completed_periods += 1
                    if running == 0:
                        seg_start = cursor
                    running += 1
                    seg_end = cursor
                    longest = max(longest, running)
                else:
                    is_open_today = cursor == today_local and cfg.archived_date is None
                    is_tz_grace = cursor == grace_prev_day and cfg.archived_date is None
                    if not (is_open_today and not day_eval.is_exceeded):
                        scheduled_periods += 1
                    if not (is_open_today or is_tz_grace) or day_eval.is_exceeded:
                        _close_segment()
                cursor += timedelta(days=1)
        else:
            period_type: GoalPeriod = (
                "weekly"
                if streak_unit == "week"
                else ("monthly" if streak_unit == "month" else "yearly")
            )
            periods = iter_period_bounds(period_type, cfg.start_date, effective_end, week_starts_on)
            for p_start, p_end in periods:
                is_partial_first = p_start < cfg.start_date
                is_current_open = p_start <= today_local <= p_end and cfg.archived_date is None
                period_total = Decimal("0")
                completed_days_in_period = 0
                d = max(p_start, cfg.start_date)
                while d <= min(p_end, effective_end):
                    amt = totals_by_date.get(d, Decimal("0"))
                    period_total += amt
                    if cfg.goal_direction == "positive" and amt >= cfg.target_value:
                        completed_days_in_period += 1
                    d += timedelta(days=1)

                if cfg.frequency_type == "days_per_week":
                    required_days = cfg.schedule_days_per_week or 1
                    achieved = completed_days_in_period >= required_days
                    exceeded = False
                elif cfg.goal_direction == "positive":
                    achieved = period_total >= cfg.target_value
                    exceeded = False
                else:
                    exceeded = period_total > cfg.target_value
                    achieved = not exceeded and not is_current_open

                if achieved:
                    scheduled_periods += 1
                    completed_periods += 1
                    if running == 0:
                        seg_start = max(p_start, cfg.start_date)
                    running += 1
                    seg_end = min(p_end, effective_end)
                    longest = max(longest, running)
                else:
                    if not is_partial_first and not (is_current_open and not exceeded):
                        scheduled_periods += 1
                    if (not is_current_open and not is_partial_first) or exceeded:
                        _close_segment()

    current_streak = 0 if cfg.archived_date is not None else running
    if running > 0 and seg_start is not None and seg_end is not None:
        streaks_history.append(
            StreakSegment(start_date=seg_start, end_date=seg_end, length=running)
        )
    streaks_history.reverse()  # Most recent first

    # Compute today/current-period progress snapshot
    if streak_unit == "day":
        today_progress = evaluate_day_progress(
            cfg,
            today_local,
            totals_by_date.get(today_local, Decimal("0")),
            today_local in skipped_dates,
            today_local=today_local,
        )
    else:
        p_type: GoalPeriod = (
            "weekly"
            if streak_unit == "week"
            else ("monthly" if streak_unit == "month" else "yearly")
        )
        cp_start, cp_end = get_period_bounds(p_type, today_local, week_starts_on)
        cp_total = sum(
            (amt for d, amt in totals_by_date.items() if cp_start <= d <= cp_end),
            Decimal("0"),
        )
        if cfg.frequency_type == "days_per_week":
            req_days = Decimal(cfg.schedule_days_per_week or 1)
            done_days = Decimal(
                sum(
                    1
                    for d, amt in totals_by_date.items()
                    if cp_start <= d <= cp_end and amt >= cfg.target_value
                )
            )
            cp_ratio = float(min(Decimal("1"), done_days / req_days))
            cp_done = done_days >= req_days
            today_progress = PeriodProgress(
                period_start=cp_start,
                period_end=cp_end,
                total_amount=done_days,
                target_value=req_days,
                progress_ratio=cp_ratio,
                is_completed=cp_done,
                is_exceeded=False,
                is_skipped=False,
                status="completed" if cp_done else ("partial" if done_days > 0 else "incomplete"),
            )
        else:
            cp_ratio = float(min(Decimal("1"), cp_total / cfg.target_value))
            cp_exceeded = cfg.goal_direction == "reduce" and cp_total > cfg.target_value
            cp_done = (
                cp_total >= cfg.target_value
                if cfg.goal_direction == "positive"
                else not cp_exceeded
            )
            cp_status: DayEvalStatus = (
                "exceeded"
                if cp_exceeded
                else ("completed" if cp_done else ("partial" if cp_total > 0 else "incomplete"))
            )
            today_progress = PeriodProgress(
                period_start=cp_start,
                period_end=cp_end,
                total_amount=cp_total,
                target_value=cfg.target_value,
                progress_ratio=cp_ratio,
                is_completed=cp_done,
                is_exceeded=cp_exceeded,
                is_skipped=False,
                status=cp_status,
            )

    # Personal records
    daily_record = Decimal("0")
    daily_record_date: date | None = None
    weekly_totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    monthly_totals: dict[tuple[int, int], Decimal] = defaultdict(lambda: Decimal("0"))
    for d, amt in totals_by_date.items():
        if amt > daily_record:
            daily_record = amt
            daily_record_date = d
        w_start, _ = get_period_bounds("weekly", d, week_starts_on)
        weekly_totals[w_start] += amt
        monthly_totals[(d.year, d.month)] += amt

    weekly_record = max(weekly_totals.values(), default=Decimal("0"))
    monthly_record = max(monthly_totals.values(), default=Decimal("0"))

    # Chart points & timeframe totals
    chart_anchor = anchor_date or today_local
    chart_points: list[ChartPoint] = []
    if timeframe == "day":
        val = totals_by_date.get(chart_anchor, Decimal("0"))
        chart_points.append(
            ChartPoint(
                label=chart_anchor.strftime("%d/%m"),
                date_key=chart_anchor,
                value=val,
                completed=val >= cfg.target_value,
            )
        )
    elif timeframe == "week":
        ws, we = get_period_bounds("weekly", chart_anchor, week_starts_on)
        d = ws
        while d <= we:
            val = totals_by_date.get(d, Decimal("0"))
            chart_points.append(
                ChartPoint(
                    label=d.strftime("%d/%m"),
                    date_key=d,
                    value=val,
                    completed=val >= cfg.target_value,
                )
            )
            d += timedelta(days=1)
    elif timeframe == "month":
        ms, me = get_period_bounds("monthly", chart_anchor, week_starts_on)
        d = ms
        while d <= me:
            val = totals_by_date.get(d, Decimal("0"))
            chart_points.append(
                ChartPoint(
                    label=str(d.day),
                    date_key=d,
                    value=val,
                    completed=val >= cfg.target_value,
                )
            )
            d += timedelta(days=1)
    elif timeframe == "year":
        for month_num in range(1, 13):
            m_date = date(chart_anchor.year, month_num, 1)
            val = monthly_totals.get((chart_anchor.year, month_num), Decimal("0"))
            chart_points.append(
                ChartPoint(
                    label=f"T{month_num}",
                    date_key=m_date,
                    value=val,
                    completed=val >= cfg.target_value,
                )
            )
    else:  # "all" grouped by month from start_date to effective_end
        if effective_end >= cfg.start_date:
            month_bounds = iter_period_bounds(
                "monthly", cfg.start_date, effective_end, week_starts_on
            )
            for ms, _ in month_bounds:
                val = monthly_totals.get((ms.year, ms.month), Decimal("0"))
                chart_points.append(
                    ChartPoint(
                        label=ms.strftime("%m/%y"),
                        date_key=ms,
                        value=val,
                        completed=val >= cfg.target_value,
                    )
                )

    timeframe_total = sum((pt.value for pt in chart_points), Decimal("0"))
    non_zero_len = max(1, len(chart_points))
    average_per_period = (timeframe_total / Decimal(non_zero_len)).quantize(Decimal("0.01"))
    completion_rate = (
        round((completed_periods / scheduled_periods) * 100.0, 1) if scheduled_periods > 0 else 0.0
    )

    return HabitAnalyticsResult(
        current_streak=current_streak,
        longest_streak=longest,
        streak_unit=streak_unit,
        completion_rate=completion_rate,
        completed_periods=completed_periods,
        scheduled_periods=scheduled_periods,
        total_amount=timeframe_total,
        average_per_period=average_per_period,
        daily_record=daily_record,
        daily_record_date=daily_record_date,
        weekly_record=weekly_record,
        monthly_record=monthly_record,
        streaks_history=streaks_history,
        today_progress=today_progress,
        chart_points=chart_points,
    )
