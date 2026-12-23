from __future__ import annotations

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_liveness_endpoint_returns_standard_envelope(client: AsyncClient) -> None:
    response = await client.get("/api/v1/health", headers={"X-Request-ID": "req_custom_1"})
    assert response.status_code == 200
    assert response.headers["X-Request-ID"] == "req_custom_1"
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"

    body = response.json()
    assert body["data"]["status"] == "ok"
    assert body["data"]["environment"] == "test"
    assert body["meta"]["request_id"] == "req_custom_1"


@pytest.mark.asyncio
async def test_readiness_endpoint_verifies_database_and_optional_redis(
    client: AsyncClient,
) -> None:
    response = await client.get("/api/v1/health/ready")
    assert response.status_code == 200
    body = response.json()
    assert body["data"]["status"] == "ready"
    assert body["data"]["checks"]["database"]["status"] == "ok"
    assert body["data"]["checks"]["redis"]["status"] == "disabled"
