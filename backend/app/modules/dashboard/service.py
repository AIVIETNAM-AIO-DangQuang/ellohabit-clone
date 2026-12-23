from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal
from typing import Literal, cast
from zoneinfo import ZoneInfo

from app.db.uow import UnitOfWork
from app.modules.analytics.domain.streak_engine import (
    PeriodProgress,
    calculate_habit_analytics,
    evaluate_day_progress,
)
from app.modules.auth.models import User
from app.modules.auth.repository import AuthRepository
from app.modules.dashboard.schemas import (
    DailySummaryData,
    DashboardData,
    DashboardHabitItemData,
    RecentActivityItemData,
    StreakSummaryData,
    UpcomingReminderData,
    WeeklyProgressDayData,
)
from app.modules.habits.domain.habit_scheduler import (
    FrequencyType,
    GoalPeriod,
    HabitScheduleSpec,
    WeekStartsOn,
    get_period_bounds,
    get_week_bounds,
    is_scheduled_on,
)
from app.modules.habits.models import Habit, HabitEntry, HabitReminder
from app.modules.habits.repository import HabitRepository
from app.modules.habits.schemas import PeriodProgressData
from app.modules.habits.service import build_analytics_config, to_entry_records
from app.modules.tasks.models import Task
from app.modules.tasks.repository import TaskRepository
from app.modules.tasks.schemas import TaskData, TaskListData
from app.modules.tasks.service import serialize_task
from app.shared.timezone import today_in_timezone


def _to_progress_schema(progress: PeriodProgress) -> PeriodProgressData:
    return PeriodProgressData(
        period_start=progress.period_start,
        period_end=progress.period_end,
        total_amount=float(progress.total_amount),
        target_value=float(progress.target_value),
        progress_ratio=progress.progress_ratio,
        is_completed=progress.is_completed,
        is_exceeded=progress.is_exceeded,
        is_skipped=progress.is_skipped,
        status=progress.status,
    )


def _evaluate_habit_for_date(
    *,
    habit: Habit,
    entries: list[HabitEntry],
    target_date: date,
    today_local: date,
    tz_name: str,
    week_starts_on: WeekStartsOn,
) -> PeriodProgress:
    cfg = build_analytics_config(habit, tz_name=tz_name)
    totals: dict[date, Decimal] = defaultdict(lambda: Decimal("0"))
    skipped: set[date] = set()
    for e in entries:
        if e.status == "skipped":
            skipped.add(e.entry_date)
        else:
            totals[e.entry_date] += e.amount

    if habit.goal_period == "daily" and habit.frequency_type != "days_per_week":
        return evaluate_day_progress(
            cfg,
            target_date,
            totals.get(target_date, Decimal("0")),
            target_date in skipped,
            today_local=today_local,
        )

    # Weekly / Monthly / Yearly / days_per_week progress for the period containing target_date
    p_type: GoalPeriod = (
        "weekly"
        if (habit.goal_period == "weekly" or habit.frequency_type == "days_per_week")
        else cast(GoalPeriod, habit.goal_period)
    )
    p_start, p_end = get_period_bounds(p_type, target_date, week_starts_on)
    if habit.frequency_type == "days_per_week":
        req_days = Decimal(habit.schedule_days_per_week or 1)
        done_days = Decimal(
            sum(1 for d, amt in totals.items() if p_start <= d <= p_end and amt >= cfg.target_value)
        )
        ratio = float(min(Decimal("1"), done_days / req_days))
        done = done_days >= req_days
        return PeriodProgress(
            period_start=p_start,
            period_end=p_end,
            total_amount=done_days,
            target_value=req_days,
            progress_ratio=ratio,
            is_completed=done,
            is_exceeded=False,
            is_skipped=False,
            status="completed" if done else ("partial" if done_days > 0 else "incomplete"),
        )

    period_total = sum(
        (amt for d, amt in totals.items() if p_start <= d <= p_end),
        Decimal("0"),
    )
    ratio = (
        float(min(Decimal("1"), period_total / cfg.target_value)) if cfg.target_value > 0 else 0.0
    )
    exceeded = cfg.goal_direction == "reduce" and period_total > cfg.target_value
    completed = (
        period_total >= cfg.target_value if cfg.goal_direction == "positive" else not exceeded
    )
    status_val: Literal["completed", "partial", "incomplete", "exceeded"] = (
        "exceeded"
        if exceeded
        else ("completed" if completed else ("partial" if period_total > 0 else "incomplete"))
    )
    return PeriodProgress(
        period_start=p_start,
        period_end=p_end,
        total_amount=period_total,
        target_value=cfg.target_value,
        progress_ratio=ratio,
        is_completed=completed,
        is_exceeded=exceeded,
        is_skipped=False,
        status=status_val,
    )


class DashboardService:
    """Single-request Dashboard aggregator backed by real habits, entries, reminders, and tasks."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._auth_repo = AuthRepository(uow.session)
        self._habit_repo = HabitRepository(uow.session)
        self._task_repo = TaskRepository(uow.session)

    async def get_dashboard(
        self,
        *,
        user: User,
        target_date: date | None = None,
        list_id: uuid.UUID | None = None,
        search: str | None = None,
    ) -> DashboardData:
        prefs = await self._auth_repo.get_preferences_by_user_id(user.id)
        tz_name = prefs.timezone if prefs else "UTC"
        week_starts_on = cast(WeekStartsOn, prefs.week_starts_on if prefs else "monday")
        grace_until = prefs.timezone_grace_until_date if prefs else None
        now_utc = datetime.now(UTC)
        today_local = today_in_timezone(tz_name, now_utc=now_utc)
        selected_date = target_date or today_local
        try:
            now_local_time = now_utc.astimezone(ZoneInfo(tz_name)).time()
        except Exception:
            now_local_time = now_utc.time()

        week_start, week_end = get_week_bounds(selected_date, week_starts_on)

        # Ensure default task list exists and fetch all required data in batched queries (no N+1)
        async with self._uow.transaction():
            await self._task_repo.ensure_default_list(user.id)

        habits = await self._habit_repo.list_habits(user_id=user.id, archived=False)
        habit_ids = [h.id for h in habits]
        reminders = await self._habit_repo.list_reminders_for_habits(
            user_id=user.id,
            habit_ids=habit_ids,
        )
        entries = await self._habit_repo.list_entries_for_habits(
            user_id=user.id,
            habit_ids=habit_ids,
        )
        task_lists = await self._task_repo.list_task_lists(user.id)
        window_tasks = await self._task_repo.list_tasks_for_dashboard_window(
            user_id=user.id,
            window_start=week_start,
            window_end=week_end,
            today_local=today_local,
            task_list_id=list_id,
        )
        recent_completed_tasks = await self._task_repo.list_recent_completed_tasks(
            user_id=user.id,
            limit=10,
        )

        entries_by_habit: dict[uuid.UUID, list[HabitEntry]] = defaultdict(list)
        for ent in entries:
            entries_by_habit[ent.habit_id].append(ent)

        reminders_by_habit: dict[uuid.UUID, list[HabitReminder]] = defaultdict(list)
        for rem in reminders:
            reminders_by_habit[rem.habit_id].append(rem)

        habit_by_id = {h.id: h for h in habits}

        # 1) Compute streak & analytics for each active habit via pure Streak Engine
        analytics_by_habit = {
            h.id: calculate_habit_analytics(
                build_analytics_config(h, tz_name=tz_name),
                to_entry_records(entries_by_habit[h.id]),
                today_local=today_local,
                week_starts_on=week_starts_on,
                timezone_grace_until_date=grace_until,
            )
            for h in habits
        }

        # 2) Build Streak Summary from ALL active habits (unfiltered overview)
        best_current = 0
        best_current_name: str | None = None
        best_current_unit = "day"
        best_longest = 0
        active_streaks_count = 0
        for h in habits:
            an = analytics_by_habit[h.id]
            if an.current_streak > 0:
                active_streaks_count += 1
            if an.current_streak > best_current:
                best_current = an.current_streak
                best_current_name = h.name
                best_current_unit = an.streak_unit
            if an.longest_streak > best_longest:
                best_longest = an.longest_streak

        streak_summary = StreakSummaryData(
            best_current_streak=best_current,
            best_current_streak_habit_name=best_current_name,
            best_current_streak_unit=best_current_unit,
            best_longest_streak=best_longest,
            active_streaks_count=active_streaks_count,
            total_active_habits=len(habits),
        )

        # 3) Partition habits for selected_date into daily_habits vs other_habits
        search_norm = search.strip().lower() if search and search.strip() else None
        daily_habits: list[DashboardHabitItemData] = []
        other_habits: list[DashboardHabitItemData] = []
        selected_day_habit_completion: dict[uuid.UUID, bool] = {}

        habits_total_for_rate = 0
        habits_completed_for_rate = 0

        for h in habits:
            if selected_date < h.start_date:
                continue
            day_prog = _evaluate_habit_for_date(
                habit=h,
                entries=entries_by_habit[h.id],
                target_date=selected_date,
                today_local=today_local,
                tz_name=tz_name,
                week_starts_on=week_starts_on,
            )
            selected_day_habit_completion[h.id] = day_prog.is_completed

            an = analytics_by_habit[h.id]
            is_daily_bucket = h.goal_period == "daily" and h.frequency_type != "days_per_week"
            cfg_sched = build_analytics_config(h, tz_name=tz_name)
            scheduled_today = is_scheduled_on(
                # build lightweight schedule spec via helper
                _habit_to_schedule(h),
                selected_date,
            )

            if is_daily_bucket and not scheduled_today:
                continue

            # Daily completion rate includes daily-scheduled non-skipped habits (BR-02.1)
            if is_daily_bucket and not day_prog.is_skipped:
                habits_total_for_rate += 1
                if day_prog.is_completed:
                    habits_completed_for_rate += 1

            if search_norm and search_norm not in h.name.lower():
                continue

            item = DashboardHabitItemData(
                id=h.id,
                category_id=h.category_id,
                name=h.name,
                description=h.description,
                icon=h.icon,
                color=h.color,
                tracking_type=cfg_sched.tracking_type,
                goal_direction=cfg_sched.goal_direction,
                target_value=float(h.target_value),
                unit=h.unit,
                increment_step=float(h.increment_step),
                goal_period=cast(GoalPeriod, h.goal_period),
                frequency_type=cast(FrequencyType, h.frequency_type),
                start_date=h.start_date,
                current_streak=an.current_streak,
                longest_streak=an.longest_streak,
                streak_unit=an.streak_unit,
                completion_rate=an.completion_rate,
                day_progress=_to_progress_schema(day_prog),
            )
            if is_daily_bucket:
                daily_habits.append(item)
            else:
                other_habits.append(item)

        # 4) Tasks for selected_date (+ multi-day spans + overdue pending tasks when viewing today)
        tasks_for_day: list[Task] = []
        for t in window_tasks:
            effective_end = t.end_date or t.due_date
            is_due_selected = (
                t.due_date is not None
                and effective_end is not None
                and t.due_date <= selected_date <= effective_end
            )
            is_overdue_for_today = (
                selected_date == today_local
                and t.status == "pending"
                and effective_end is not None
                and effective_end < today_local
            )
            if not (is_due_selected or is_overdue_for_today):
                continue
            tasks_for_day.append(t)

        tasks_total_for_rate = sum(1 for t in tasks_for_day if t.status != "wont_do")
        tasks_completed_for_rate = sum(1 for t in tasks_for_day if t.status == "completed")

        serialized_tasks: list[TaskData] = [
            serialize_task(t, today_local=today_local)
            for t in tasks_for_day
            if not search_norm or search_norm in t.title.lower()
        ]

        total_items = habits_total_for_rate + tasks_total_for_rate
        completed_items = habits_completed_for_rate + tasks_completed_for_rate
        daily_rate = round((completed_items / total_items) * 100.0, 1) if total_items > 0 else 0.0

        daily_summary = DailySummaryData(
            completed_count=completed_items,
            total_count=total_items,
            completion_rate=daily_rate,
            habits_completed=habits_completed_for_rate,
            habits_total=habits_total_for_rate,
            tasks_completed=tasks_completed_for_rate,
            tasks_total=tasks_total_for_rate,
        )

        # 5) 7-day Weekly Progress Chart aligned to week_starts_on
        weekly_progress: list[WeeklyProgressDayData] = []
        cursor = week_start
        while cursor <= week_end:
            day_total = 0
            day_completed = 0
            for h in habits:
                if cursor < h.start_date:
                    continue
                if h.goal_period != "daily" or h.frequency_type == "days_per_week":
                    continue
                if not is_scheduled_on(_habit_to_schedule(h), cursor):
                    continue
                prog = _evaluate_habit_for_date(
                    habit=h,
                    entries=entries_by_habit[h.id],
                    target_date=cursor,
                    today_local=today_local,
                    tz_name=tz_name,
                    week_starts_on=week_starts_on,
                )
                if prog.is_skipped:
                    continue
                day_total += 1
                if prog.is_completed:
                    day_completed += 1

            for t in window_tasks:
                t_end = t.end_date or t.due_date
                if (
                    t.due_date is not None
                    and t_end is not None
                    and t.due_date <= cursor <= t_end
                    and t.status != "wont_do"
                ):
                    day_total += 1
                    if t.status == "completed":
                        day_completed += 1

            day_rate = round((day_completed / day_total) * 100.0, 1) if day_total > 0 else 0.0
            weekly_progress.append(
                WeeklyProgressDayData(
                    date=cursor,
                    weekday_index=cursor.weekday(),
                    completed_count=day_completed,
                    total_count=day_total,
                    completion_rate=day_rate,
                    is_today=cursor == today_local,
                    is_selected=cursor == selected_date,
                )
            )
            cursor += timedelta(days=1)

        # 6) Upcoming Reminders for selected_date's weekday
        selected_dow = selected_date.weekday()
        upcoming_reminders: list[UpcomingReminderData] = []
        for h in habits:
            if selected_date < h.start_date:
                continue
            for rem in reminders_by_habit[h.id]:
                if not rem.enabled or selected_dow not in rem.weekdays:
                    continue
                is_past = selected_date < today_local or (
                    selected_date == today_local and rem.reminder_time < now_local_time
                )
                upcoming_reminders.append(
                    UpcomingReminderData(
                        id=rem.id,
                        habit_id=h.id,
                        habit_name=h.name,
                        habit_icon=h.icon,
                        habit_color=h.color,
                        reminder_time=rem.reminder_time,
                        is_past=is_past,
                        is_habit_completed=selected_day_habit_completion.get(h.id, False),
                    )
                )
        upcoming_reminders.sort(key=lambda r: (r.is_habit_completed, r.reminder_time))

        # 7) Recent Activity (real latest habit_entries + completed tasks)
        activity_feed: list[RecentActivityItemData] = []
        for ent in entries:
            h_obj = habit_by_id.get(ent.habit_id)
            if h_obj is None:
                continue
            subtitle = (
                f"Đã bỏ qua ({ent.entry_date})"
                if ent.status == "skipped"
                else f"+{float(ent.amount):g} {h_obj.unit} · {ent.entry_date}"
            )
            activity_feed.append(
                RecentActivityItemData(
                    id=f"habit_entry:{ent.id}",
                    type="habit_entry",
                    target_id=h_obj.id,
                    title=h_obj.name,
                    subtitle=subtitle,
                    color=h_obj.color,
                    occurred_at=ent.logged_at,
                )
            )

        for t in recent_completed_tasks:
            if t.completed_at is None:
                continue
            activity_feed.append(
                RecentActivityItemData(
                    id=f"task_completed:{t.id}",
                    type="task_completed",
                    target_id=t.id,
                    title=t.title,
                    subtitle="Đã hoàn thành nhiệm vụ",
                    color=t.color,
                    occurred_at=t.completed_at,
                )
            )

        activity_feed.sort(key=lambda item: item.occurred_at, reverse=True)

        return DashboardData(
            date=selected_date,
            today_local=today_local,
            timezone=tz_name,
            week_starts_on=week_starts_on,
            greeting_name=user.display_name,
            daily_summary=daily_summary,
            streak_summary=streak_summary,
            weekly_progress=weekly_progress,
            daily_habits=daily_habits,
            other_habits=other_habits,
            tasks=serialized_tasks,
            task_lists=[TaskListData.model_validate(tl) for tl in task_lists],
            upcoming_reminders=upcoming_reminders[:8],
            recent_activity=activity_feed[:8],
        )


def _habit_to_schedule(habit: Habit) -> HabitScheduleSpec:
    return HabitScheduleSpec(
        start_date=habit.start_date,
        goal_period=cast(GoalPeriod, habit.goal_period),
        frequency_type=cast(FrequencyType, habit.frequency_type),
        schedule_weekdays=tuple(habit.schedule_weekdays or ()),
        schedule_days_per_week=habit.schedule_days_per_week,
        custom_interval_days=habit.custom_interval_days,
    )
