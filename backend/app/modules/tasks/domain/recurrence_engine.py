from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, timedelta
from typing import Literal

RecurrenceType = Literal[
    "daily",
    "weekly",
    "monthly",
    "yearly",
    "custom_interval",
    "custom_weekdays",
]
RecurrenceEndType = Literal["never", "on_date", "after_count"]


@dataclass(frozen=True)
class RecurrenceRuleSpec:
    """Pure framework-agnostic specification of a fixed-schedule recurrence rule."""

    recurrence_type: RecurrenceType
    anchor_date: date
    interval_value: int = 1
    weekdays: tuple[int, ...] = ()
    day_of_month: int | None = None
    end_type: RecurrenceEndType = "never"
    end_date: date | None = None
    max_occurrences: int | None = None
    occurrences_generated: int = 1
    is_active: bool = True


def _add_months_clamped(
    base_year: int,
    base_month: int,
    target_dom: int,
    delta_months: int,
) -> date:
    """Add `delta_months` and clamp day-of-month (29/30/31) to valid month end (leap-year safe)."""
    total_months = (base_year * 12 + (base_month - 1)) + delta_months
    year, zero_month = divmod(total_months, 12)
    month = zero_month + 1
    last_day = calendar.monthrange(year, month)[1]
    return date(year, month, min(target_dom, last_day))


def _step_occurrence(rule: RecurrenceRuleSpec, current: date, step_index: int) -> date:
    """Compute the deterministic occurrence date at `step_index` (0 = anchor_date)."""
    interval = max(1, rule.interval_value)
    if rule.recurrence_type in ("daily", "custom_interval"):
        return rule.anchor_date + timedelta(days=step_index * interval)

    if rule.recurrence_type == "weekly":
        return rule.anchor_date + timedelta(days=step_index * 7 * interval)

    if rule.recurrence_type == "monthly":
        dom = rule.day_of_month or rule.anchor_date.day
        return _add_months_clamped(
            rule.anchor_date.year,
            rule.anchor_date.month,
            dom,
            step_index * interval,
        )

    if rule.recurrence_type == "yearly":
        target_year = rule.anchor_date.year + step_index * interval
        target_month = rule.anchor_date.month
        target_day = rule.anchor_date.day
        last_day = calendar.monthrange(target_year, target_month)[1]
        return date(target_year, target_month, min(target_day, last_day))

    # custom_weekdays: walk forward to next matching weekday strictly after `current`
    allowed = tuple(sorted({d for d in rule.weekdays if 0 <= d <= 6})) or (
        rule.anchor_date.weekday(),
    )
    candidate = current + timedelta(days=1)
    anchor_week_monday = rule.anchor_date - timedelta(days=rule.anchor_date.weekday())
    while True:
        cand_week_monday = candidate - timedelta(days=candidate.weekday())
        weeks_diff = (cand_week_monday - anchor_week_monday).days // 7
        if weeks_diff >= 0 and weeks_diff % interval == 0 and candidate.weekday() in allowed:
            return candidate
        candidate += timedelta(days=1)


def _iter_occurrences(rule: RecurrenceRuleSpec, *, up_to: date) -> list[date]:
    """Generate deterministic fixed-schedule occurrence dates from `anchor_date` up to `up_to`."""
    if not rule.is_active:
        return []

    results: list[date] = []
    if rule.recurrence_type == "custom_weekdays":
        allowed = tuple(sorted({d for d in rule.weekdays if 0 <= d <= 6})) or (
            rule.anchor_date.weekday(),
        )
        interval = max(1, rule.interval_value)
        anchor_monday = rule.anchor_date - timedelta(days=rule.anchor_date.weekday())
        cursor = rule.anchor_date
        while cursor <= up_to:
            if rule.end_type == "on_date" and rule.end_date is not None and cursor > rule.end_date:
                break
            cand_monday = cursor - timedelta(days=cursor.weekday())
            weeks_diff = (cand_monday - anchor_monday).days // 7
            if weeks_diff % interval == 0 and cursor.weekday() in allowed:
                results.append(cursor)
                if (
                    rule.end_type == "after_count"
                    and rule.max_occurrences is not None
                    and len(results) >= rule.max_occurrences
                ):
                    break
            cursor += timedelta(days=1)
        return results

    step = 0
    while True:
        occ = _step_occurrence(rule, rule.anchor_date, step)
        if occ > up_to:
            break
        if rule.end_type == "on_date" and rule.end_date is not None and occ > rule.end_date:
            break
        results.append(occ)
        if (
            rule.end_type == "after_count"
            and rule.max_occurrences is not None
            and len(results) >= rule.max_occurrences
        ):
            break
        step += 1
    return results


def compute_next_occurrence(
    rule: RecurrenceRuleSpec,
    after_date: date,
    *,
    today_local: date | None = None,
) -> date | None:
    """Compute the next fixed-schedule occurrence strictly after `after_date`.

    If completed late (`today_local > after_date`), skips past missed occurrences so
    the next scheduled task lands on or after `today_local` while staying aligned to
    the original `anchor_date` schedule (FR-07.5, BR-07.2).
    """
    if not rule.is_active:
        return None

    if (
        rule.end_type == "after_count"
        and rule.max_occurrences is not None
        and rule.occurrences_generated >= rule.max_occurrences
    ):
        return None

    next_after = after_date + timedelta(days=1)
    min_allowed = max(next_after, today_local or next_after)
    if rule.end_type == "on_date" and rule.end_date is not None and min_allowed > rule.end_date:
        return None

    if rule.recurrence_type == "custom_weekdays":
        candidate = max(after_date, rule.anchor_date - timedelta(days=1))
        for _ in range(4000):
            candidate = _step_occurrence(rule, candidate, 0)
            if (
                rule.end_type == "on_date"
                and rule.end_date is not None
                and candidate > rule.end_date
            ):
                return None
            if candidate >= min_allowed:
                return candidate
        return None

    step = 1
    while step <= 10_000:
        occ = _step_occurrence(rule, rule.anchor_date, step)
        if rule.end_type == "on_date" and rule.end_date is not None and occ > rule.end_date:
            return None
        if occ >= min_allowed:
            return occ
        step += 1
    return None


def project_occurrences(
    rule: RecurrenceRuleSpec,
    existing_dates: set[date],
    window_start: date,
    window_end: date,
) -> list[date]:
    """Project virtual future/window occurrence dates without duplicating materialized tasks."""
    if not rule.is_active or window_end < window_start or window_end < rule.anchor_date:
        return []

    all_in_range = _iter_occurrences(rule, up_to=window_end)
    return [d for d in all_in_range if window_start <= d <= window_end and d not in existing_dates]
