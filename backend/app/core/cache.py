from __future__ import annotations

import time
from typing import Protocol


class CacheStore(Protocol):
    async def get(self, key: str) -> str | None: ...
    async def set(self, key: str, value: str, *, ttl_seconds: int) -> None: ...
    async def delete(self, key: str) -> None: ...
    async def ping(self) -> bool: ...


class InMemoryCacheStore:
    """TTL-aware in-memory cache adapter for local dev/test when Redis is disabled."""

    def __init__(self) -> None:
        self._store: dict[str, tuple[str, float]] = {}

    async def get(self, key: str) -> str | None:
        entry = self._store.get(key)
        if entry is None:
            return None
        value, expires_at = entry
        if time.monotonic() >= expires_at:
            self._store.pop(key, None)
            return None
        return value

    async def set(self, key: str, value: str, *, ttl_seconds: int) -> None:
        self._store[key] = (value, time.monotonic() + ttl_seconds)

    async def delete(self, key: str) -> None:
        self._store.pop(key, None)

    async def ping(self) -> bool:
        return True


class RedisCacheStore:
    """Optional Redis cache adapter enabled automatically when REDIS_URL is configured."""

    def __init__(self, redis_url: str) -> None:
        import redis.asyncio as aioredis

        self._client = aioredis.from_url(  # type: ignore[no-untyped-call]
            redis_url,
            decode_responses=True,
        )

    async def get(self, key: str) -> str | None:
        result = await self._client.get(key)
        return str(result) if result is not None else None

    async def set(self, key: str, value: str, *, ttl_seconds: int) -> None:
        await self._client.set(key, value, ex=ttl_seconds)

    async def delete(self, key: str) -> None:
        await self._client.delete(key)

    async def ping(self) -> bool:
        return bool(await self._client.ping())

    async def close(self) -> None:
        await self._client.aclose()


def create_cache_store(redis_url: str | None) -> CacheStore:
    if redis_url:
        return RedisCacheStore(redis_url)
    return InMemoryCacheStore()
