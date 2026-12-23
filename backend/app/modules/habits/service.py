from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import UTC, date, datetime
from typing import Literal, cast

from app.core.errors import ConflictError, NotFoundError, ValidationDomainError
from app.db.uow import UnitOfWork
from app.modules.analytics.domain.streak_engine import (
    GoalDirection,
    HabitAnalyticsConfig,
    HabitAnalyticsResult,
    HabitEntryRecord,
    PeriodProgress,
    calculate_habit_analytics,
)
from app.modules.auth.repository import AuthRepository
from app.modules.habits.domain.habit_scheduler import FrequencyType, GoalPeriod, WeekStartsOn
from app.modules.habits.models import Habit, HabitEntry, HabitReminder
from app.modules.habits.repository import HabitRepository
from app.modules.habits.schemas import (
    HabitCategoryCreate,
    HabitCategoryData,
    HabitCategoryUpdate,
    HabitCreateRequest,
    HabitData,
    HabitEntryCreateRequest,
    HabitEntryData,
    HabitEntryMutationResult,
    HabitEntryUpdateRequest,
    HabitReminderCreate,
    HabitReminderData,
    HabitReminderUpdate,
    HabitUpdateRequest,
    PeriodProgressData,
)
from app.shared.envelopes import PaginationMeta
from app.shared.pagination import decode_cursor, encode_cursor
from app.shared.timezone import today_in_timezone


def build_analytics_config(habit: Habit, *, tz_name: str) -> HabitAnalyticsConfig:
    archived_date: date | None = None
    if habit.archived_at is not None:
        archived_date = today_in_timezone(tz_name, now_utc=habit.archived_at)
    return HabitAnalyticsConfig(
        start_date=habit.start_date,
        tracking_type=cast(Literal["binary", "count"], habit.tracking_type),
        goal_direction=cast(GoalDirection, habit.goal_direction),
        target_value=habit.target_value,
        goal_period=cast(GoalPeriod, habit.goal_period),
        frequency_type=cast(FrequencyType, habit.frequency_type),
        schedule_weekdays=tuple(habit.schedule_weekdays or ()),
        schedule_days_per_week=habit.schedule_days_per_week,
        custom_interval_days=habit.custom_interval_days,
        archived_date=archived_date,
    )


def to_entry_records(entries: list[HabitEntry]) -> list[HabitEntryRecord]:
    return [
        HabitEntryRecord(
            entry_date=e.entry_date,
            amount=e.amount,
            status=cast(Literal["logged", "skipped"], e.status),
        )
        for e in entries
    ]


def _serialize_progress(progress: PeriodProgress) -> PeriodProgressData:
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


def _serialize_entry(entry: HabitEntry) -> HabitEntryData:
    return HabitEntryData(
        id=entry.id,
        habit_id=entry.habit_id,
        entry_date=entry.entry_date,
        logged_at=entry.logged_at,
        amount=float(entry.amount),
        status=cast(Literal["logged", "skipped"], entry.status),
        source=cast(Literal["quick", "manual", "timer"], entry.source),
        note=entry.note,
        created_at=entry.created_at,
    )


def _serialize_habit(
    habit: Habit,
    reminders: list[HabitReminder],
    analytics: HabitAnalyticsResult,
) -> HabitData:
    return HabitData(
        id=habit.id,
        category_id=habit.category_id,
        name=habit.name,
        description=habit.description,
        icon=habit.icon,
        color=habit.color,
        tracking_type=cast(Literal["binary", "count"], habit.tracking_type),
        goal_direction=cast(GoalDirection, habit.goal_direction),
        target_value=float(habit.target_value),
        unit=habit.unit,
        increment_step=float(habit.increment_step),
        goal_period=cast(GoalPeriod, habit.goal_period),
        frequency_type=cast(FrequencyType, habit.frequency_type),
        schedule_weekdays=habit.schedule_weekdays,
        schedule_days_per_week=habit.schedule_days_per_week,
        custom_interval_days=habit.custom_interval_days,
        start_date=habit.start_date,
        archived_at=habit.archived_at,
        sort_order=habit.sort_order,
        created_at=habit.created_at,
        reminders=[HabitReminderData.model_validate(r) for r in reminders],
        current_streak=analytics.current_streak,
        longest_streak=analytics.longest_streak,
        streak_unit=analytics.streak_unit,
        completion_rate=analytics.completion_rate,
        today_progress=_serialize_progress(analytics.today_progress),
    )


class HabitService:
    """Application service orchestrating Habit Management & Tracking (FR-03, FR-04)."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._repo = HabitRepository(uow.session)
        self._auth_repo = AuthRepository(uow.session)

    async def _user_time_context(
        self,
        user_id: uuid.UUID,
    ) -> tuple[str, WeekStartsOn, date, date | None]:
        prefs = await self._auth_repo.get_preferences_by_user_id(user_id)
        tz_name = prefs.timezone if prefs else "UTC"
        week_starts_on = cast(WeekStartsOn, prefs.week_starts_on if prefs else "monday")
        today_local = today_in_timezone(tz_name)
        grace_until = prefs.timezone_grace_until_date if prefs else None
        return tz_name, week_starts_on, today_local, grace_until

    # ---------------- Categories ----------------

    async def list_categories(self, *, user_id: uuid.UUID) -> list[HabitCategoryData]:
        async with self._uow.transaction():
            cats = await self._repo.ensure_default_categories(user_id)
        return [HabitCategoryData.model_validate(c) for c in cats]

    async def create_category(
        self,
        *,
        user_id: uuid.UUID,
        payload: HabitCategoryCreate,
    ) -> HabitCategoryData:
        existing = await self._repo.get_category_by_name(user_id=user_id, name=payload.name)
        if existing is not None:
            raise ConflictError("Tên danh mục đã tồn tại.", code="DUPLICATE_NAME")
        async with self._uow.transaction():
            cat = await self._repo.create_category(
                user_id=user_id,
                name=payload.name,
                icon=payload.icon,
                color=payload.color,
            )
        return HabitCategoryData.model_validate(cat)

    async def update_category(
        self,
        *,
        user_id: uuid.UUID,
        category_id: uuid.UUID,
        payload: HabitCategoryUpdate,
    ) -> HabitCategoryData:
        cat = await self._repo.get_category(user_id=user_id, category_id=category_id)
        if cat is None:
            raise NotFoundError("Không tìm thấy danh mục thói quen.")
        if payload.name is not None and payload.name.lower() != cat.name.lower():
            dup = await self._repo.get_category_by_name(user_id=user_id, name=payload.name)
            if dup is not None:
                raise ConflictError("Tên danh mục đã tồn tại.", code="DUPLICATE_NAME")
            cat.name = payload.name
        if payload.icon is not None:
            cat.icon = payload.icon
        if payload.color is not None:
            cat.color = payload.color
        async with self._uow.transaction():
            await self._uow.session.flush()
        return HabitCategoryData.model_validate(cat)

    async def delete_category(self, *, user_id: uuid.UUID, category_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            deleted = await self._repo.delete_category(user_id=user_id, category_id=category_id)
            if not deleted:
                raise NotFoundError("Không tìm thấy danh mục thói quen.")

    # ---------------- Habits CRUD ----------------

    async def list_habits(
        self,
        *,
        user_id: uuid.UUID,
        archived: bool = False,
        category_id: uuid.UUID | None = None,
    ) -> list[HabitData]:
        tz_name, week_starts_on, today_local, grace_until = await self._user_time_context(user_id)
        habits = await self._repo.list_habits(
            user_id=user_id,
            archived=archived,
            category_id=category_id,
        )
        habit_ids = [h.id for h in habits]
        reminders = await self._repo.list_reminders_for_habits(
            user_id=user_id,
            habit_ids=habit_ids,
        )
        entries = await self._repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=habit_ids,
        )
        reminders_by_habit: dict[uuid.UUID, list[HabitReminder]] = defaultdict(list)
        for rem in reminders:
            reminders_by_habit[rem.habit_id].append(rem)
        entries_by_habit: dict[uuid.UUID, list[HabitEntry]] = defaultdict(list)
        for ent in entries:
            entries_by_habit[ent.habit_id].append(ent)

        results: list[HabitData] = []
        for habit in habits:
            analytics = calculate_habit_analytics(
                build_analytics_config(habit, tz_name=tz_name),
                to_entry_records(entries_by_habit[habit.id]),
                today_local=today_local,
                week_starts_on=week_starts_on,
                timezone_grace_until_date=grace_until,
            )
            results.append(_serialize_habit(habit, reminders_by_habit[habit.id], analytics))
        return results

    async def get_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> HabitData:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")
        tz_name, week_starts_on, today_local, grace_until = await self._user_time_context(user_id)
        reminders = await self._repo.list_reminders_for_habits(
            user_id=user_id,
            habit_ids=[habit.id],
        )
        entries = await self._repo.list_entries_for_habits(
            user_id=user_id,
            habit_ids=[habit.id],
        )
        analytics = calculate_habit_analytics(
            build_analytics_config(habit, tz_name=tz_name),
            to_entry_records(entries),
            today_local=today_local,
            week_starts_on=week_starts_on,
            timezone_grace_until_date=grace_until,
        )
        return _serialize_habit(habit, reminders, analytics)

    async def create_habit(
        self,
        *,
        user_id: uuid.UUID,
        payload: HabitCreateRequest,
    ) -> HabitData:
        tz_name, week_starts_on, today_local, grace_until = await self._user_time_context(user_id)
        if payload.category_id is not None:
            cat = await self._repo.get_category(user_id=user_id, category_id=payload.category_id)
            if cat is None:
                raise NotFoundError("Không tìm thấy danh mục đã chọn.")

        start_date = payload.start_date or today_local
        habit = Habit(
            user_id=user_id,
            category_id=payload.category_id,
            name=payload.name,
            description=payload.description,
            icon=payload.icon,
            color=payload.color,
            tracking_type=payload.tracking_type,
            goal_direction=payload.goal_direction,
            target_value=payload.target_value,
            unit=payload.unit,
            increment_step=payload.increment_step,
            goal_period=payload.goal_period,
            frequency_type=payload.frequency_type,
            schedule_weekdays=payload.schedule_weekdays,
            schedule_days_per_week=payload.schedule_days_per_week,
            custom_interval_days=payload.custom_interval_days,
            start_date=start_date,
        )

        created_reminders: list[HabitReminder] = []
        seen_slots: set[tuple[object, tuple[int, ...]]] = set()
        async with self._uow.transaction():
            await self._repo.create_habit(habit)
            for rem in payload.reminders:
                slot = (rem.reminder_time, tuple(rem.weekdays))
                if slot in seen_slots:
                    continue
                seen_slots.add(slot)
                created_reminders.append(
                    await self._repo.create_reminder(
                        user_id=user_id,
                        habit_id=habit.id,
                        reminder_time=rem.reminder_time,
                        weekdays=rem.weekdays,
                        enabled=rem.enabled,
                    )
                )

        analytics = calculate_habit_analytics(
            build_analytics_config(habit, tz_name=tz_name),
            [],
            today_local=today_local,
            week_starts_on=week_starts_on,
            timezone_grace_until_date=grace_until,
        )
        return _serialize_habit(habit, created_reminders, analytics)

    async def update_habit(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        payload: HabitUpdateRequest,
    ) -> HabitData:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        fields = payload.model_fields_set
        if "category_id" in fields and payload.category_id is not None:
            cat = await self._repo.get_category(user_id=user_id, category_id=payload.category_id)
            if cat is None:
                raise NotFoundError("Không tìm thấy danh mục đã chọn.")

        if "name" in fields and payload.name is not None:
            habit.name = payload.name
        if "description" in fields:
            habit.description = payload.description
        if "category_id" in fields:
            habit.category_id = payload.category_id
        if "icon" in fields and payload.icon is not None:
            habit.icon = payload.icon
        if "color" in fields and payload.color is not None:
            habit.color = payload.color
        if "goal_direction" in fields and payload.goal_direction is not None:
            habit.goal_direction = payload.goal_direction
        if (
            "target_value" in fields
            and payload.target_value is not None
            and habit.tracking_type == "count"
        ):
            habit.target_value = payload.target_value
        if "unit" in fields and payload.unit is not None:
            habit.unit = payload.unit
        if (
            "increment_step" in fields
            and payload.increment_step is not None
            and habit.tracking_type == "count"
        ):
            habit.increment_step = payload.increment_step
        if "goal_period" in fields and payload.goal_period is not None:
            habit.goal_period = payload.goal_period
        if "frequency_type" in fields and payload.frequency_type is not None:
            habit.frequency_type = payload.frequency_type
        if "schedule_weekdays" in fields:
            habit.schedule_weekdays = payload.schedule_weekdays
        if "schedule_days_per_week" in fields:
            habit.schedule_days_per_week = payload.schedule_days_per_week
        if "custom_interval_days" in fields:
            habit.custom_interval_days = payload.custom_interval_days
        if "start_date" in fields and payload.start_date is not None:
            habit.start_date = payload.start_date

        # Validate resulting schedule consistency
        if habit.frequency_type == "specific_weekdays" and not habit.schedule_weekdays:
            raise ValidationDomainError("Vui lòng chọn ít nhất 1 thứ trong tuần.")
        if habit.frequency_type == "days_per_week" and habit.schedule_days_per_week is None:
            raise ValidationDomainError("Vui lòng nhập số ngày mỗi tuần (1–7).")
        if habit.frequency_type == "custom_interval" and habit.custom_interval_days is None:
            raise ValidationDomainError("Vui lòng nhập chu kỳ tùy chỉnh (2–365 ngày).")

        async with self._uow.transaction():
            await self._repo.touch_habit_updated(habit)

        return await self.get_habit(user_id=user_id, habit_id=habit_id)

    async def archive_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> HabitData:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")
        async with self._uow.transaction():
            habit.archived_at = datetime.now(UTC)
            await self._repo.touch_habit_updated(habit)
        return await self.get_habit(user_id=user_id, habit_id=habit_id)

    async def unarchive_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> HabitData:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")
        async with self._uow.transaction():
            habit.archived_at = None
            await self._repo.touch_habit_updated(habit)
        return await self.get_habit(user_id=user_id, habit_id=habit_id)

    async def delete_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            deleted = await self._repo.delete_habit(user_id=user_id, habit_id=habit_id)
            if not deleted:
                raise NotFoundError("Không tìm thấy thói quen.")

    # ---------------- Reminders ----------------

    async def add_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        payload: HabitReminderCreate,
    ) -> HabitReminderData:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        existing = await self._repo.list_reminders_for_habits(user_id=user_id, habit_ids=[habit_id])
        for rem in existing:
            same_time = rem.reminder_time == payload.reminder_time
            if same_time and sorted(rem.weekdays) == payload.weekdays:
                raise ConflictError(
                    "Lời nhắc với khung giờ và ngày này đã tồn tại.",
                    code="DUPLICATE_REMINDER",
                )

        async with self._uow.transaction():
            created = await self._repo.create_reminder(
                user_id=user_id,
                habit_id=habit_id,
                reminder_time=payload.reminder_time,
                weekdays=payload.weekdays,
                enabled=payload.enabled,
            )
        return HabitReminderData.model_validate(created)

    async def update_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        reminder_id: uuid.UUID,
        payload: HabitReminderUpdate,
    ) -> HabitReminderData:
        reminder = await self._repo.get_reminder(
            user_id=user_id,
            habit_id=habit_id,
            reminder_id=reminder_id,
        )
        if reminder is None:
            raise NotFoundError("Không tìm thấy lời nhắc.")
        if payload.reminder_time is not None:
            reminder.reminder_time = payload.reminder_time
        if payload.weekdays is not None:
            reminder.weekdays = payload.weekdays
        if payload.enabled is not None:
            reminder.enabled = payload.enabled
        async with self._uow.transaction():
            await self._uow.session.flush()
        return HabitReminderData.model_validate(reminder)

    async def delete_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        reminder_id: uuid.UUID,
    ) -> None:
        async with self._uow.transaction():
            deleted = await self._repo.delete_reminder(
                user_id=user_id,
                habit_id=habit_id,
                reminder_id=reminder_id,
            )
            if not deleted:
                raise NotFoundError("Không tìm thấy lời nhắc.")

    # ---------------- Habit Entries (Tracking) ----------------

    async def list_entries(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        start_date: date | None = None,
        end_date: date | None = None,
        cursor: str | None = None,
        limit: int = 20,
    ) -> tuple[list[HabitEntryData], PaginationMeta]:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        offset = 0
        if cursor is not None:
            decoded = decode_cursor(cursor)
            offset = int(decoded.get("offset", 0))

        rows = await self._repo.list_entries_paginated(
            user_id=user_id,
            habit_id=habit_id,
            start_date=start_date,
            end_date=end_date,
            limit=limit,
            offset=offset,
        )
        has_more = len(rows) > limit
        page_rows = rows[:limit]
        next_cursor = encode_cursor({"offset": offset + limit}) if has_more else None
        return (
            [_serialize_entry(r) for r in page_rows],
            PaginationMeta(limit=limit, next_cursor=next_cursor, has_more=has_more),
        )

    async def _recompute_result(
        self,
        *,
        user_id: uuid.UUID,
        habit: Habit,
        entry: HabitEntry | None,
    ) -> HabitEntryMutationResult:
        tz_name, week_starts_on, today_local, grace_until = await self._user_time_context(user_id)
        entries = await self._repo.list_entries_for_habits(user_id=user_id, habit_ids=[habit.id])
        analytics = calculate_habit_analytics(
            build_analytics_config(habit, tz_name=tz_name),
            to_entry_records(entries),
            today_local=today_local,
            week_starts_on=week_starts_on,
            timezone_grace_until_date=grace_until,
        )
        return HabitEntryMutationResult(
            entry=_serialize_entry(entry) if entry is not None else None,
            today_progress=_serialize_progress(analytics.today_progress),
            current_streak=analytics.current_streak,
            longest_streak=analytics.longest_streak,
            streak_unit=analytics.streak_unit,
            completion_rate=analytics.completion_rate,
        )

    async def create_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        payload: HabitEntryCreateRequest,
        idempotency_key: str | None = None,
    ) -> HabitEntryMutationResult:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        if idempotency_key:
            existing_idem = await self._repo.get_entry_by_idempotency_key(
                user_id=user_id,
                idempotency_key=idempotency_key,
            )
            if existing_idem is not None:
                if existing_idem.habit_id != habit.id:
                    raise ConflictError(
                        "Khóa chống lặp đã được dùng cho thói quen khác.",
                        code="IDEMPOTENCY_CONFLICT",
                    )
                return await self._recompute_result(
                    user_id=user_id,
                    habit=habit,
                    entry=existing_idem,
                )

        if habit.archived_at is not None:
            raise ValidationDomainError(
                "Không thể ghi nhận hoạt động cho thói quen đã lưu trữ.",
                code="HABIT_ARCHIVED",
            )

        _, _, today_local, _ = await self._user_time_context(user_id)
        entry_date = payload.entry_date or today_local
        if entry_date > today_local:
            raise ValidationDomainError(
                "Chỉ có thể ghi nhận thói quen từ hôm nay trở về trước.",
                code="FUTURE_DATE_NOT_ALLOWED",
            )
        if entry_date < habit.start_date:
            raise ValidationDomainError(
                "Ngày thực hiện nằm trước ngày bắt đầu thói quen. Hãy cập nhật Ngày bắt đầu trước.",
                code="DATE_BEFORE_START_DATE",
            )

        is_binary = habit.tracking_type == "binary"
        day_entries = await self._repo.list_entries_for_day(
            user_id=user_id,
            habit_id=habit.id,
            entry_date=entry_date,
        )

        if payload.status == "logged":
            if is_binary and any(e.status == "logged" for e in day_entries):
                raise ConflictError(
                    "Thói quen này đã được đánh dấu hoàn thành trong ngày đã chọn.",
                    code="HABIT_ALREADY_COMPLETED_TODAY",
                )
            amount = habit.increment_step if payload.amount is None else payload.amount
            if is_binary:
                amount = habit.target_value
        else:
            if any(e.status == "skipped" for e in day_entries):
                raise ConflictError(
                    "Ngày này đã được đánh dấu bỏ qua.",
                    code="HABIT_ALREADY_SKIPPED",
                )
            amount = payload.amount or habit.target_value * 0

        async with self._uow.transaction():
            # Keep logged and skipped mutually exclusive on the same day (H2)
            if payload.status == "logged":
                await self._repo.delete_entries_for_day_by_status(
                    user_id=user_id,
                    habit_id=habit.id,
                    entry_date=entry_date,
                    status="skipped",
                )
            else:
                await self._repo.delete_entries_for_day_by_status(
                    user_id=user_id,
                    habit_id=habit.id,
                    entry_date=entry_date,
                    status="logged",
                )

            created = await self._repo.create_entry(
                user_id=user_id,
                habit_id=habit.id,
                entry_date=entry_date,
                logged_at=payload.logged_at or datetime.now(UTC),
                amount=amount,
                status=payload.status,
                source=payload.source,
                is_binary_habit=is_binary,
                idempotency_key=idempotency_key,
                note=payload.note,
            )

        return await self._recompute_result(user_id=user_id, habit=habit, entry=created)

    async def update_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_id: uuid.UUID,
        payload: HabitEntryUpdateRequest,
    ) -> HabitEntryMutationResult:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")
        entry = await self._repo.get_entry(
            user_id=user_id,
            habit_id=habit_id,
            entry_id=entry_id,
        )
        if entry is None:
            raise NotFoundError("Không tìm thấy mục hoạt động.")

        if payload.amount is not None:
            if entry.status == "skipped":
                raise ValidationDomainError("Không thể đổi số lượng của ngày đã bỏ qua.")
            if habit.tracking_type == "binary":
                raise ValidationDomainError("Thói quen đánh dấu đơn có giá trị cố định bằng 1.")
            entry.amount = payload.amount
        if "note" in payload.model_fields_set:
            entry.note = payload.note
        if payload.logged_at is not None:
            entry.logged_at = payload.logged_at
        entry.updated_at = datetime.now(UTC)

        async with self._uow.transaction():
            await self._uow.session.flush()

        return await self._recompute_result(user_id=user_id, habit=habit, entry=entry)

    async def delete_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_id: uuid.UUID,
    ) -> HabitEntryMutationResult:
        habit = await self._repo.get_habit(user_id=user_id, habit_id=habit_id)
        if habit is None:
            raise NotFoundError("Không tìm thấy thói quen.")

        async with self._uow.transaction():
            deleted = await self._repo.delete_entry(
                user_id=user_id,
                habit_id=habit_id,
                entry_id=entry_id,
            )
            if not deleted:
                raise NotFoundError("Không tìm thấy mục hoạt động.")

        return await self._recompute_result(user_id=user_id, habit=habit, entry=None)
