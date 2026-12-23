from __future__ import annotations

from collections.abc import AsyncIterator
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import Settings, get_settings

_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None

_ASYNCPG_UNSUPPORTED_QUERY_KEYS = frozenset({"sslmode", "channel_binding"})


def prepare_async_database_url(raw_url: str) -> tuple[str, dict[str, object]]:
    """Normalize PostgreSQL URLs (including Neon/Supabase/Render formats) for asyncpg.

    - Converts `postgres://` or `postgresql://` into `postgresql+asyncpg://`.
    - Translates psycopg2-style `sslmode=require` into asyncpg `connect_args={"ssl": "require"}`
      and strips unsupported query parameters such as `channel_binding`.
    """
    url = raw_url.strip()
    if url.startswith("sqlite"):
        return url, {}

    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    parts = urlsplit(url)
    if not parts.query:
        return url, {}

    connect_args: dict[str, object] = {}
    filtered_params: list[tuple[str, str]] = []
    for key, value in parse_qsl(parts.query, keep_blank_values=True):
        lower_key = key.lower()
        if lower_key == "sslmode":
            if value.lower() not in ("", "disable", "allow"):
                connect_args["ssl"] = "require"
            continue
        if lower_key in _ASYNCPG_UNSUPPORTED_QUERY_KEYS:
            continue
        filtered_params.append((key, value))

    cleaned_url = urlunsplit(
        (parts.scheme, parts.netloc, parts.path, urlencode(filtered_params), parts.fragment)
    )
    return cleaned_url, connect_args


def create_engine_from_settings(settings: Settings) -> AsyncEngine:
    """Construct an AsyncEngine tuned for PostgreSQL (or SQLite in unit tests)."""
    url, connect_args = prepare_async_database_url(settings.effective_database_url)
    kwargs: dict[str, object] = {
        "echo": settings.DB_ECHO,
        "pool_pre_ping": True,
    }
    if connect_args:
        kwargs["connect_args"] = connect_args
    if not url.startswith("sqlite"):
        kwargs["pool_size"] = settings.DB_POOL_SIZE
        kwargs["max_overflow"] = settings.DB_MAX_OVERFLOW
    return create_async_engine(url, **kwargs)


def init_db_engine(settings: Settings | None = None) -> AsyncEngine:
    """Initialize module-level async engine and sessionmaker."""
    global _engine, _session_factory
    cfg = settings or get_settings()
    _engine = create_engine_from_settings(cfg)
    _session_factory = async_sessionmaker(
        bind=_engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )
    return _engine


def get_engine() -> AsyncEngine:
    if _engine is None:
        return init_db_engine()
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    if _session_factory is None:
        init_db_engine()
    assert _session_factory is not None
    return _session_factory


async def dispose_db_engine() -> None:
    global _engine, _session_factory
    if _engine is not None:
        await _engine.dispose()
        _engine = None
        _session_factory = None


async def get_db_session() -> AsyncIterator[AsyncSession]:
    """FastAPI dependency yielding a managed AsyncSession."""
    factory = get_session_factory()
    async with factory() as session:
        yield session
