from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import UTC, datetime
from typing import Any, cast

from sqlalchemy import CursorResult, and_, delete, desc, func, or_, select

from app.core.errors import ConflictError, NotFoundError, ValidationDomainError
from app.db.uow import UnitOfWork
from app.modules.habits.repository import HabitRepository
from app.modules.journal.models import (
    JournalEntry,
    JournalEntryHabit,
    JournalEntryLabel,
    JournalLabel,
)
from app.modules.journal.schemas import (
    JournalCreateRequest,
    JournalEntryData,
    JournalHabitLinkData,
    JournalLabelCreateRequest,
    JournalLabelData,
    JournalUpdateRequest,
)
from app.shared.envelopes import PaginationMeta
from app.shared.pagination import decode_cursor, encode_cursor
from app.shared.sanitize import extract_plain_text, sanitize_rich_html


class JournalService:
    """Rich-text journal service with nh3 XSS sanitization, habit snapshots, search & bookmarks."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._session = uow.session
        self._habit_repo = HabitRepository(uow.session)

    async def _serialize_entries(
        self,
        *,
        user_id: uuid.UUID,
        entries: list[JournalEntry],
    ) -> list[JournalEntryData]:
        if not entries:
            return []
        ids = [e.id for e in entries]
        h_res = await self._session.execute(
            select(JournalEntryHabit).where(JournalEntryHabit.journal_entry_id.in_(ids))
        )
        habits_by_entry: dict[uuid.UUID, list[JournalHabitLinkData]] = defaultdict(list)
        for h_link in h_res.scalars().all():
            habits_by_entry[h_link.journal_entry_id].append(
                JournalHabitLinkData(
                    habit_id=h_link.habit_id,
                    habit_name=h_link.habit_name_snapshot,
                    habit_color=h_link.habit_color_snapshot,
                )
            )

        lbl_res = await self._session.execute(
            select(JournalEntryLabel.journal_entry_id, JournalLabel)
            .join(JournalLabel, JournalLabel.id == JournalEntryLabel.label_id)
            .where(
                JournalEntryLabel.journal_entry_id.in_(ids),
                JournalLabel.user_id == user_id,
            )
        )
        labels_by_entry: dict[uuid.UUID, list[JournalLabelData]] = defaultdict(list)
        for entry_id, lbl in lbl_res.all():
            labels_by_entry[entry_id].append(JournalLabelData.model_validate(lbl))

        return [
            JournalEntryData(
                id=e.id,
                title=e.title,
                content_html=e.content_html,
                content_plain=e.content_plain,
                entry_at=e.entry_at,
                is_bookmarked=e.is_bookmarked,
                habits=habits_by_entry[e.id],
                labels=labels_by_entry[e.id],
                created_at=e.created_at,
                updated_at=e.updated_at,
            )
            for e in entries
        ]

    # ---------------- Labels ----------------

    async def list_labels(self, *, user_id: uuid.UUID) -> list[JournalLabelData]:
        res = await self._session.execute(
            select(JournalLabel)
            .where(JournalLabel.user_id == user_id)
            .order_by(JournalLabel.name.asc())
        )
        return [JournalLabelData.model_validate(r) for r in res.scalars().all()]

    async def create_label(
        self,
        *,
        user_id: uuid.UUID,
        payload: JournalLabelCreateRequest,
    ) -> JournalLabelData:
        dup_res = await self._session.execute(
            select(JournalLabel).where(
                JournalLabel.user_id == user_id,
                func.lower(JournalLabel.name) == payload.name.lower(),
            )
        )
        if dup_res.scalar_one_or_none() is not None:
            raise ConflictError("Tên nhãn nhật ký đã tồn tại.", code="DUPLICATE_NAME")
        lbl = JournalLabel(user_id=user_id, name=payload.name, color=payload.color)
        async with self._uow.transaction():
            self._session.add(lbl)
            await self._session.flush()
        return JournalLabelData.model_validate(lbl)

    async def delete_label(self, *, user_id: uuid.UUID, label_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            res = cast(
                CursorResult[Any],
                await self._session.execute(
                    delete(JournalLabel).where(
                        JournalLabel.id == label_id,
                        JournalLabel.user_id == user_id,
                    )
                ),
            )
            if (res.rowcount or 0) == 0:
                raise NotFoundError("Không tìm thấy nhãn nhật ký.")

    # ---------------- Journal Entries ----------------

    async def list_entries(
        self,
        *,
        user_id: uuid.UUID,
        q: str | None = None,
        bookmarked: bool | None = None,
        habit_id: uuid.UUID | None = None,
        label_id: uuid.UUID | None = None,
        cursor: str | None = None,
        limit: int = 20,
    ) -> tuple[list[JournalEntryData], PaginationMeta]:
        offset = int(decode_cursor(cursor).get("offset", 0)) if cursor else 0
        conditions = [JournalEntry.user_id == user_id]
        if bookmarked is not None:
            conditions.append(JournalEntry.is_bookmarked.is_(bookmarked))
        if q and q.strip():
            pattern = f"%{q.strip().lower()}%"
            conditions.append(
                or_(
                    func.lower(JournalEntry.content_plain).like(pattern),
                    func.lower(func.coalesce(JournalEntry.title, "")).like(pattern),
                )
            )
        if habit_id is not None:
            sub_h = select(JournalEntryHabit.journal_entry_id).where(
                JournalEntryHabit.habit_id == habit_id
            )
            conditions.append(JournalEntry.id.in_(sub_h))
        if label_id is not None:
            sub_l = select(JournalEntryLabel.journal_entry_id).where(
                JournalEntryLabel.label_id == label_id
            )
            conditions.append(JournalEntry.id.in_(sub_l))

        res = await self._session.execute(
            select(JournalEntry)
            .where(and_(*conditions))
            .order_by(desc(JournalEntry.entry_at), desc(JournalEntry.id))
            .limit(limit + 1)
            .offset(offset)
        )
        rows = list(res.scalars().all())
        has_more = len(rows) > limit
        page_rows = rows[:limit]
        next_cursor = encode_cursor({"offset": offset + limit}) if has_more else None
        return (
            await self._serialize_entries(user_id=user_id, entries=page_rows),
            PaginationMeta(limit=limit, next_cursor=next_cursor, has_more=has_more),
        )

    async def get_entry(self, *, user_id: uuid.UUID, entry_id: uuid.UUID) -> JournalEntryData:
        res = await self._session.execute(
            select(JournalEntry).where(
                JournalEntry.id == entry_id,
                JournalEntry.user_id == user_id,
            )
        )
        entry = res.scalar_one_or_none()
        if entry is None:
            raise NotFoundError("Không tìm thấy mục nhật ký.")
        serialized = await self._serialize_entries(user_id=user_id, entries=[entry])
        return serialized[0]

    async def _attach_links(
        self,
        *,
        user_id: uuid.UUID,
        entry_id: uuid.UUID,
        habit_ids: list[uuid.UUID],
        label_ids: list[uuid.UUID],
    ) -> None:
        seen_habits: set[uuid.UUID] = set()
        for hid in habit_ids:
            if hid in seen_habits:
                continue
            seen_habits.add(hid)
            habit = await self._habit_repo.get_habit(user_id=user_id, habit_id=hid)
            if habit is None:
                raise NotFoundError("Không tìm thấy thói quen liên kết.")
            self._session.add(
                JournalEntryHabit(
                    journal_entry_id=entry_id,
                    habit_id=habit.id,
                    habit_name_snapshot=habit.name,
                    habit_color_snapshot=habit.color,
                )
            )

        if label_ids:
            unique_lids = list(set(label_ids))
            l_res = await self._session.execute(
                select(JournalLabel.id).where(
                    JournalLabel.user_id == user_id,
                    JournalLabel.id.in_(unique_lids),
                )
            )
            valid_lids = {r[0] for r in l_res.all()}
            for lid in unique_lids:
                if lid in valid_lids:
                    self._session.add(JournalEntryLabel(journal_entry_id=entry_id, label_id=lid))

    async def create_entry(
        self,
        *,
        user_id: uuid.UUID,
        payload: JournalCreateRequest,
    ) -> JournalEntryData:
        sanitized = sanitize_rich_html(payload.content_html)
        plain = extract_plain_text(sanitized)
        if not plain:
            raise ValidationDomainError("Nội dung nhật ký không được để trống.")

        entry = JournalEntry(
            user_id=user_id,
            title=payload.title.strip() if payload.title and payload.title.strip() else None,
            content_html=sanitized,
            content_plain=plain,
            entry_at=payload.entry_at or datetime.now(UTC),
            is_bookmarked=payload.is_bookmarked,
        )
        async with self._uow.transaction():
            self._session.add(entry)
            await self._session.flush()
            await self._attach_links(
                user_id=user_id,
                entry_id=entry.id,
                habit_ids=payload.habit_ids,
                label_ids=payload.label_ids,
            )
            await self._session.flush()
        return await self.get_entry(user_id=user_id, entry_id=entry.id)

    async def update_entry(
        self,
        *,
        user_id: uuid.UUID,
        entry_id: uuid.UUID,
        payload: JournalUpdateRequest,
    ) -> JournalEntryData:
        res = await self._session.execute(
            select(JournalEntry).where(
                JournalEntry.id == entry_id,
                JournalEntry.user_id == user_id,
            )
        )
        entry = res.scalar_one_or_none()
        if entry is None:
            raise NotFoundError("Không tìm thấy mục nhật ký.")

        fields = payload.model_fields_set
        if "title" in fields:
            entry.title = payload.title.strip() if payload.title and payload.title.strip() else None
        if "content_html" in fields and payload.content_html is not None:
            sanitized = sanitize_rich_html(payload.content_html)
            plain = extract_plain_text(sanitized)
            if not plain:
                raise ValidationDomainError("Nội dung nhật ký không được để trống.")
            entry.content_html = sanitized
            entry.content_plain = plain
        if "entry_at" in fields and payload.entry_at is not None:
            entry.entry_at = payload.entry_at
        if "is_bookmarked" in fields and payload.is_bookmarked is not None:
            entry.is_bookmarked = payload.is_bookmarked
        entry.updated_at = datetime.now(UTC)

        async with self._uow.transaction():
            if "habit_ids" in fields and payload.habit_ids is not None:
                await self._session.execute(
                    delete(JournalEntryHabit).where(JournalEntryHabit.journal_entry_id == entry.id)
                )
            if "label_ids" in fields and payload.label_ids is not None:
                await self._session.execute(
                    delete(JournalEntryLabel).where(JournalEntryLabel.journal_entry_id == entry.id)
                )
            await self._attach_links(
                user_id=user_id,
                entry_id=entry.id,
                habit_ids=(
                    payload.habit_ids
                    if "habit_ids" in fields and payload.habit_ids is not None
                    else []
                ),
                label_ids=(
                    payload.label_ids
                    if "label_ids" in fields and payload.label_ids is not None
                    else []
                ),
            )
            await self._session.flush()
        return await self.get_entry(user_id=user_id, entry_id=entry.id)

    async def toggle_bookmark(
        self,
        *,
        user_id: uuid.UUID,
        entry_id: uuid.UUID,
    ) -> JournalEntryData:
        res = await self._session.execute(
            select(JournalEntry).where(
                JournalEntry.id == entry_id,
                JournalEntry.user_id == user_id,
            )
        )
        entry = res.scalar_one_or_none()
        if entry is None:
            raise NotFoundError("Không tìm thấy mục nhật ký.")
        entry.is_bookmarked = not entry.is_bookmarked
        entry.updated_at = datetime.now(UTC)
        async with self._uow.transaction():
            await self._session.flush()
        return await self.get_entry(user_id=user_id, entry_id=entry.id)

    async def delete_entry(self, *, user_id: uuid.UUID, entry_id: uuid.UUID) -> None:
        async with self._uow.transaction():
            res = cast(
                CursorResult[Any],
                await self._session.execute(
                    delete(JournalEntry).where(
                        JournalEntry.id == entry_id,
                        JournalEntry.user_id == user_id,
                    )
                ),
            )
            if (res.rowcount or 0) == 0:
                raise NotFoundError("Không tìm thấy mục nhật ký.")
