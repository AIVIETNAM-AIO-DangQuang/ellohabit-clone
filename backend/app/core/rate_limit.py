from __future__ import annotations

import time
from collections import deque
from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class RateLimitResult:
    allowed: bool
    remaining: int
    retry_after_seconds: int


class RateLimiter(Protocol):
    async def check(self, key: str, *, limit: int, window_seconds: int) -> RateLimitResult: ...


class InMemoryRateLimiter:
    """Sliding-window in-memory rate limiter for local dev/test without Redis."""

    def __init__(self) -> None:
        self._buckets: dict[str, deque[float]] = {}

    async def check(self, key: str, *, limit: int, window_seconds: int) -> RateLimitResult:
        now = time.monotonic()
        cutoff = now - window_seconds
        bucket = self._buckets.setdefault(key, deque())
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()

        if len(bucket) >= limit:
            retry_after = max(1, int(window_seconds - (now - bucket[0])) + 1)
            return RateLimitResult(allowed=False, remaining=0, retry_after_seconds=retry_after)

        bucket.append(now)
        return RateLimitResult(
            allowed=True,
            remaining=max(0, limit - len(bucket)),
            retry_after_seconds=0,
        )


class RedisRateLimiter:
    """Distributed sliding-window rate limiter backed by Redis sorted sets."""

    def __init__(self, redis_url: str) -> None:
        import redis.asyncio as aioredis

        self._client = aioredis.from_url(  # type: ignore[no-untyped-call]
            redis_url,
            decode_responses=True,
        )

    async def check(self, key: str, *, limit: int, window_seconds: int) -> RateLimitResult:
        now = time.time()
        cutoff = now - window_seconds
        redis_key = f"rl:{key}"
        pipe = self._client.pipeline()
        pipe.zremrangebyscore(redis_key, 0, cutoff)
        pipe.zcard(redis_key)
        _, current_count = await pipe.execute()

        if int(current_count) >= limit:
            oldest = await self._client.zrange(redis_key, 0, 0, withscores=True)
            retry_after = window_seconds
            if oldest:
                retry_after = max(1, int(window_seconds - (now - float(oldest[0][1]))) + 1)
            return RateLimitResult(allowed=False, remaining=0, retry_after_seconds=retry_after)

        member = f"{now:.6f}"
        pipe2 = self._client.pipeline()
        pipe2.zadd(redis_key, {member: now})
        pipe2.expire(redis_key, window_seconds + 1)
        await pipe2.execute()
        return RateLimitResult(
            allowed=True,
            remaining=max(0, limit - int(current_count) - 1),
            retry_after_seconds=0,
        )

    async def close(self) -> None:
        await self._client.aclose()


def create_rate_limiter(redis_url: str | None) -> RateLimiter:
    if redis_url:
        return RedisRateLimiter(redis_url)
    return InMemoryRateLimiter()
