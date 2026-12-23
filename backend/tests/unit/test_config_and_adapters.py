from __future__ import annotations

import pytest
from pydantic import ValidationError

from app.core.cache import InMemoryCacheStore
from app.core.config import Settings
from app.core.rate_limit import InMemoryRateLimiter


def test_settings_rejects_short_jwt_secret() -> None:
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,  # type: ignore[call-arg]
            APP_ENV="development",
            DATABASE_URL="sqlite+aiosqlite:///:memory:",
            JWT_SECRET_KEY="too-short",
        )


def test_settings_rejects_insecure_production_defaults() -> None:
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,  # type: ignore[call-arg]
            APP_ENV="production",
            DATABASE_URL="postgresql+asyncpg://u:p@db:5432/app",
            JWT_SECRET_KEY="a" * 40,
            COOKIE_SECURE=False,
        )

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,  # type: ignore[call-arg]
            APP_ENV="production",
            DATABASE_URL="postgresql+asyncpg://u:p@db:5432/app",
            JWT_SECRET_KEY="replace-with-a-secure-random-secret-key-at-least-32-chars",
            COOKIE_SECURE=True,
        )


def test_settings_parses_cors_origins_and_test_db_url() -> None:
    cfg = Settings(
        _env_file=None,  # type: ignore[call-arg]
        APP_ENV="test",
        DATABASE_URL="postgresql+asyncpg://u:p@localhost:5432/dev",
        TEST_DATABASE_URL="postgresql+asyncpg://u:p@localhost:5432/test",
        JWT_SECRET_KEY="x" * 40,
        CORS_ORIGINS="http://localhost:3000, https://app.example.com",
    )
    assert cfg.cors_origin_list == ["http://localhost:3000", "https://app.example.com"]
    assert cfg.effective_database_url.endswith("/test")


@pytest.mark.asyncio
async def test_in_memory_cache_and_rate_limiter() -> None:
    cache = InMemoryCacheStore()
    assert await cache.ping() is True
    await cache.set("k1", "v1", ttl_seconds=60)
    assert await cache.get("k1") == "v1"
    await cache.delete("k1")
    assert await cache.get("k1") is None

    limiter = InMemoryRateLimiter()
    r1 = await limiter.check("login:ip", limit=2, window_seconds=60)
    r2 = await limiter.check("login:ip", limit=2, window_seconds=60)
    r3 = await limiter.check("login:ip", limit=2, window_seconds=60)
    assert r1.allowed is True and r1.remaining == 1
    assert r2.allowed is True and r2.remaining == 0
    assert r3.allowed is False and r3.retry_after_seconds >= 1
