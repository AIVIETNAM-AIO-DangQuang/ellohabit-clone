from __future__ import annotations

import uuid
from datetime import UTC, date, datetime, time
from decimal import Decimal
from typing import Any, cast

from sqlalchemy import CursorResult, and_, delete, desc, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.habits.models import Habit, HabitCategory, HabitEntry, HabitReminder

DEFAULT_CATEGORIES: tuple[tuple[str, str, str], ...] = (
    ("Sức khỏe", "heart", "sky"),
    ("Thể hình", "dumbbell", "coral"),
    ("Tinh thần", "brain", "lavender"),
    ("Học tập", "book-open", "indigo"),
    ("Công việc", "briefcase", "teal"),
    ("Việc nhà", "home", "mint"),
    ("Giảm bớt", "ban", "coffee"),
)


class HabitRepository:
    """User-scoped async repository for categories, habits, reminders, and entries.

    Every method enforces `user_id` scoping to prevent cross-tenant IDOR access.
    """

    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    # ---------------- Categories ----------------

    async def list_categories(self, user_id: uuid.UUID) -> list[HabitCategory]:
        res = await self._session.execute(
            select(HabitCategory)
            .where(HabitCategory.user_id == user_id)
            .order_by(HabitCategory.sort_order.asc(), HabitCategory.name.asc())
        )
        return list(res.scalars().all())

    async def ensure_default_categories(self, user_id: uuid.UUID) -> list[HabitCategory]:
        existing = await self.list_categories(user_id)
        if existing:
            return existing
        created: list[HabitCategory] = []
        for idx, (name, icon, color) in enumerate(DEFAULT_CATEGORIES):
            cat = HabitCategory(
                user_id=user_id,
                name=name,
                icon=icon,
                color=color,
                is_system=True,
                sort_order=idx,
            )
            self._session.add(cat)
            created.append(cat)
        await self._session.flush()
        return created

    async def get_category(
        self,
        *,
        user_id: uuid.UUID,
        category_id: uuid.UUID,
    ) -> HabitCategory | None:
        res = await self._session.execute(
            select(HabitCategory).where(
                HabitCategory.id == category_id,
                HabitCategory.user_id == user_id,
            )
        )
        return res.scalar_one_or_none()

    async def get_category_by_name(
        self,
        *,
        user_id: uuid.UUID,
        name: str,
    ) -> HabitCategory | None:
        res = await self._session.execute(
            select(HabitCategory).where(
                HabitCategory.user_id == user_id,
                func.lower(HabitCategory.name) == name.strip().lower(),
            )
        )
        return res.scalar_one_or_none()

    async def create_category(
        self,
        *,
        user_id: uuid.UUID,
        name: str,
        icon: str,
        color: str,
    ) -> HabitCategory:
        cat = HabitCategory(
            user_id=user_id,
            name=name.strip(),
            icon=icon,
            color=color,
            is_system=False,
            sort_order=100,
        )
        self._session.add(cat)
        await self._session.flush()
        return cat

    async def delete_category(self, *, user_id: uuid.UUID, category_id: uuid.UUID) -> bool:
        await self._session.execute(
            update(Habit)
            .where(Habit.user_id == user_id, Habit.category_id == category_id)
            .values(category_id=None)
        )
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(HabitCategory).where(
                    HabitCategory.id == category_id,
                    HabitCategory.user_id == user_id,
                )
            ),
        )
        return (res.rowcount or 0) > 0

    # ---------------- Habits ----------------

    async def list_habits(
        self,
        *,
        user_id: uuid.UUID,
        archived: bool = False,
        category_id: uuid.UUID | None = None,
    ) -> list[Habit]:
        conditions = [Habit.user_id == user_id]
        if archived:
            conditions.append(Habit.archived_at.is_not(None))
        else:
            conditions.append(Habit.archived_at.is_(None))
        if category_id is not None:
            conditions.append(Habit.category_id == category_id)

        res = await self._session.execute(
            select(Habit)
            .where(and_(*conditions))
            .order_by(Habit.sort_order.asc(), Habit.created_at.asc())
        )
        return list(res.scalars().all())

    async def get_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> Habit | None:
        res = await self._session.execute(
            select(Habit).where(Habit.id == habit_id, Habit.user_id == user_id)
        )
        return res.scalar_one_or_none()

    async def create_habit(self, habit: Habit) -> Habit:
        self._session.add(habit)
        await self._session.flush()
        return habit

    async def delete_habit(self, *, user_id: uuid.UUID, habit_id: uuid.UUID) -> bool:
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(Habit).where(Habit.id == habit_id, Habit.user_id == user_id)
            ),
        )
        return (res.rowcount or 0) > 0

    # ---------------- Reminders ----------------

    async def list_reminders_for_habits(
        self,
        *,
        user_id: uuid.UUID,
        habit_ids: list[uuid.UUID],
    ) -> list[HabitReminder]:
        if not habit_ids:
            return []
        res = await self._session.execute(
            select(HabitReminder)
            .where(
                HabitReminder.user_id == user_id,
                HabitReminder.habit_id.in_(habit_ids),
            )
            .order_by(HabitReminder.reminder_time.asc())
        )
        return list(res.scalars().all())

    async def get_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        reminder_id: uuid.UUID,
    ) -> HabitReminder | None:
        res = await self._session.execute(
            select(HabitReminder).where(
                HabitReminder.id == reminder_id,
                HabitReminder.habit_id == habit_id,
                HabitReminder.user_id == user_id,
            )
        )
        return res.scalar_one_or_none()

    async def create_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        reminder_time: time,
        weekdays: list[int],
        enabled: bool,
    ) -> HabitReminder:
        reminder = HabitReminder(
            user_id=user_id,
            habit_id=habit_id,
            reminder_time=reminder_time,
            weekdays=sorted(set(weekdays)),
            enabled=enabled,
        )
        self._session.add(reminder)
        await self._session.flush()
        return reminder

    async def delete_reminder(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        reminder_id: uuid.UUID,
    ) -> bool:
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(HabitReminder).where(
                    HabitReminder.id == reminder_id,
                    HabitReminder.habit_id == habit_id,
                    HabitReminder.user_id == user_id,
                )
            ),
        )
        return (res.rowcount or 0) > 0

    # ---------------- Entries ----------------

    async def list_entries_for_habits(
        self,
        *,
        user_id: uuid.UUID,
        habit_ids: list[uuid.UUID],
    ) -> list[HabitEntry]:
        if not habit_ids:
            return []
        res = await self._session.execute(
            select(HabitEntry)
            .where(
                HabitEntry.user_id == user_id,
                HabitEntry.habit_id.in_(habit_ids),
            )
            .order_by(HabitEntry.entry_date.asc(), HabitEntry.logged_at.asc())
        )
        return list(res.scalars().all())

    async def list_entries_paginated(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        start_date: date | None = None,
        end_date: date | None = None,
        limit: int = 20,
        offset: int = 0,
    ) -> list[HabitEntry]:
        conditions = [HabitEntry.user_id == user_id, HabitEntry.habit_id == habit_id]
        if start_date is not None:
            conditions.append(HabitEntry.entry_date >= start_date)
        if end_date is not None:
            conditions.append(HabitEntry.entry_date <= end_date)
        res = await self._session.execute(
            select(HabitEntry)
            .where(and_(*conditions))
            .order_by(desc(HabitEntry.entry_date), desc(HabitEntry.logged_at), desc(HabitEntry.id))
            .limit(limit + 1)
            .offset(offset)
        )
        return list(res.scalars().all())

    async def get_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_id: uuid.UUID,
    ) -> HabitEntry | None:
        res = await self._session.execute(
            select(HabitEntry).where(
                HabitEntry.id == entry_id,
                HabitEntry.habit_id == habit_id,
                HabitEntry.user_id == user_id,
            )
        )
        return res.scalar_one_or_none()

    async def get_entry_by_idempotency_key(
        self,
        *,
        user_id: uuid.UUID,
        idempotency_key: str,
    ) -> HabitEntry | None:
        res = await self._session.execute(
            select(HabitEntry).where(
                HabitEntry.user_id == user_id,
                HabitEntry.idempotency_key == idempotency_key,
            )
        )
        return res.scalar_one_or_none()

    async def list_entries_for_day(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_date: date,
    ) -> list[HabitEntry]:
        res = await self._session.execute(
            select(HabitEntry).where(
                HabitEntry.user_id == user_id,
                HabitEntry.habit_id == habit_id,
                HabitEntry.entry_date == entry_date,
            )
        )
        return list(res.scalars().all())

    async def delete_entries_for_day_by_status(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_date: date,
        status: str,
    ) -> None:
        await self._session.execute(
            delete(HabitEntry).where(
                HabitEntry.user_id == user_id,
                HabitEntry.habit_id == habit_id,
                HabitEntry.entry_date == entry_date,
                HabitEntry.status == status,
            )
        )

    async def create_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_date: date,
        logged_at: datetime,
        amount: Decimal,
        status: str,
        source: str,
        is_binary_habit: bool,
        idempotency_key: str | None,
        note: str | None,
    ) -> HabitEntry:
        entry = HabitEntry(
            user_id=user_id,
            habit_id=habit_id,
            entry_date=entry_date,
            logged_at=logged_at,
            amount=amount,
            status=status,
            source=source,
            is_binary_habit=is_binary_habit,
            idempotency_key=idempotency_key,
            note=note,
        )
        self._session.add(entry)
        await self._session.flush()
        return entry

    async def delete_entry(
        self,
        *,
        user_id: uuid.UUID,
        habit_id: uuid.UUID,
        entry_id: uuid.UUID,
    ) -> bool:
        res = cast(
            CursorResult[Any],
            await self._session.execute(
                delete(HabitEntry).where(
                    HabitEntry.id == entry_id,
                    HabitEntry.habit_id == habit_id,
                    HabitEntry.user_id == user_id,
                )
            ),
        )
        return (res.rowcount or 0) > 0

    async def touch_habit_updated(self, habit: Habit) -> None:
        habit.updated_at = datetime.now(UTC)
        await self._session.flush()
