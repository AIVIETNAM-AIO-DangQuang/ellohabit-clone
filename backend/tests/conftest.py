from __future__ import annotations

import os
from collections.abc import AsyncIterator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy import event
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

# Provide isolated test defaults BEFORE importing app modules (never used in production)
os.environ.setdefault("APP_ENV", "test")
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///:memory:")
os.environ.setdefault("JWT_SECRET_KEY", "test-only-ephemeral-key-with-more-than-32-chars")
os.environ.setdefault("CORS_ORIGINS", "http://localhost:3000")
os.environ.setdefault("LOG_JSON", "false")

from app.core.config import Settings, get_settings  # noqa: E402
from app.db.base import Base  # noqa: E402
from app.db.session import get_db_session  # noqa: E402
from app.main import create_app  # noqa: E402
from app.modules.auth import models as _auth_models  # noqa: E402, F401
from app.modules.goals import models as _goal_models  # noqa: E402, F401
from app.modules.habits import models as _habit_models  # noqa: E402, F401
from app.modules.journal import models as _journal_models  # noqa: E402, F401
from app.modules.notifications import models as _notification_models  # noqa: E402, F401
from app.modules.quit_tracker import models as _quit_models  # noqa: E402, F401
from app.modules.settings import models as _settings_models  # noqa: E402, F401
from app.modules.tasks import models as _task_models  # noqa: E402, F401
from app.modules.timer import models as _timer_models  # noqa: E402, F401


@pytest.fixture(scope="session")
def test_settings() -> Settings:
    get_settings.cache_clear()
    return Settings(
        APP_ENV="test",
        DATABASE_URL=os.environ.get("TEST_DATABASE_URL", "sqlite+aiosqlite:///:memory:"),
        TEST_DATABASE_URL=os.environ.get("TEST_DATABASE_URL"),
        JWT_SECRET_KEY=os.environ["JWT_SECRET_KEY"],
        CORS_ORIGINS="http://localhost:3000",
        LOG_JSON=False,
    )


@pytest_asyncio.fixture(scope="session")
async def test_engine(test_settings: Settings) -> AsyncIterator[AsyncEngine]:
    engine = create_async_engine(test_settings.effective_database_url, echo=False)
    if test_settings.effective_database_url.startswith("sqlite"):

        @event.listens_for(engine.sync_engine, "connect")
        def _set_sqlite_pragma(dbapi_conn: object, _record: object) -> None:
            cursor = dbapi_conn.cursor()  # type: ignore[attr-defined]
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    try:
        yield engine
    finally:
        await engine.dispose()


@pytest_asyncio.fixture
async def db_session(test_engine: AsyncEngine) -> AsyncIterator[AsyncSession]:
    """Yield an AsyncSession isolated inside a rolled-back outer transaction."""
    async with test_engine.connect() as connection:
        outer_tx = await connection.begin()
        session_factory = async_sessionmaker(
            bind=connection,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=False,
        )
        async with session_factory() as session:
            try:
                yield session
            finally:
                await session.close()
        await outer_tx.rollback()


@pytest_asyncio.fixture
async def client(
    test_settings: Settings,
    db_session: AsyncSession,
) -> AsyncIterator[AsyncClient]:
    application = create_app(test_settings)

    async def _override_db() -> AsyncIterator[AsyncSession]:
        yield db_session

    application.dependency_overrides[get_db_session] = _override_db
    application.dependency_overrides[get_settings] = lambda: test_settings

    async with application.router.lifespan_context(application):
        transport = ASGITransport(app=application)
        async with AsyncClient(transport=transport, base_url="http://testserver") as async_client:
            yield async_client
