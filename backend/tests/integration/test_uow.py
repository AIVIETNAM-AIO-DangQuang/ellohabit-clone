from __future__ import annotations

import pytest
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.uow import UnitOfWork


@pytest.mark.asyncio
async def test_uow_commits_and_rolls_back_nested_transactions(
    db_session: AsyncSession,
) -> None:
    uow = UnitOfWork(db_session)

    await db_session.execute(
        text("CREATE TEMPORARY TABLE uow_probe (id INTEGER PRIMARY KEY, label TEXT NOT NULL)")
    )

    async with uow.transaction():
        await db_session.execute(text("INSERT INTO uow_probe (id, label) VALUES (1, 'committed')"))

    with pytest.raises(RuntimeError, match="forced failure"):
        async with uow.transaction():
            await db_session.execute(
                text("INSERT INTO uow_probe (id, label) VALUES (2, 'rolled_back')")
            )
            raise RuntimeError("forced failure")

    result = await db_session.execute(text("SELECT id, label FROM uow_probe ORDER BY id"))
    rows = result.fetchall()
    assert rows == [(1, "committed")]
