from __future__ import annotations

from datetime import UTC, datetime

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from pydantic import BaseModel, Field

from app.core.errors import (
    AppError,
    ConflictError,
    NotFoundError,
    RateLimitError,
    register_exception_handlers,
    serialize_safe_context,
)
from app.core.logging import request_id_ctx_var
from app.shared.envelopes import PaginationMeta, ok
from app.shared.pagination import decode_cursor, encode_cursor
from app.shared.timezone import is_valid_iana_timezone, today_in_timezone


def test_ok_envelope_includes_request_id_and_pagination() -> None:
    token = request_id_ctx_var.set("req_test123")
    try:
        envelope = ok(
            [{"id": "1"}],
            pagination=PaginationMeta(limit=20, next_cursor="abc", has_more=True),
        )
        dumped = envelope.model_dump(mode="json")
        assert dumped["data"] == [{"id": "1"}]
        assert dumped["meta"]["request_id"] == "req_test123"
        assert dumped["meta"]["pagination"] == {
            "limit": 20,
            "next_cursor": "abc",
            "has_more": True,
        }
    finally:
        request_id_ctx_var.reset(token)


def test_cursor_encode_decode_roundtrip() -> None:
    payload = {"entry_at": "2026-12-23T04:20:00Z", "id": "abc-123"}
    encoded = encode_cursor(payload)
    assert decode_cursor(encoded) == payload


def test_cursor_decode_rejects_malformed_input() -> None:
    with pytest.raises(AppError) as exc_info:
        decode_cursor("not-valid-base64-$$$")
    assert exc_info.value.code == "INVALID_CURSOR"
    assert exc_info.value.status_code == 400


def test_iana_timezone_validation_and_date_conversion() -> None:
    assert is_valid_iana_timezone("Asia/Ho_Chi_Minh") is True
    assert is_valid_iana_timezone("UTC") is True
    assert is_valid_iana_timezone("Invalid/Timezone") is False
    assert is_valid_iana_timezone("") is False

    # 2026-12-22 20:00 UTC is already 2026-12-23 03:00 in Asia/Ho_Chi_Minh (UTC+7)
    utc_moment = datetime(2026, 12, 22, 20, 0, tzinfo=UTC)
    assert str(today_in_timezone("UTC", now_utc=utc_moment)) == "2026-12-22"
    assert str(today_in_timezone("Asia/Ho_Chi_Minh", now_utc=utc_moment)) == "2026-12-23"


def test_serialize_safe_context_redacts_secrets() -> None:
    safe = serialize_safe_context(
        {"email": "a@b.com", "password": "plain", "token": "xyz", "secret": "s"}
    )
    assert safe["email"] == "a@b.com"
    assert safe["password"] == "***REDACTED***"
    assert safe["token"] == "***REDACTED***"
    assert safe["secret"] == "***REDACTED***"


class _SampleValidationBody(BaseModel):
    amount: int = Field(gt=0)


@pytest.mark.asyncio
async def test_global_exception_handlers_return_standard_error_envelope() -> None:
    mini_app = FastAPI()
    register_exception_handlers(mini_app)

    @mini_app.get("/not-found")
    async def _not_found() -> None:
        raise NotFoundError()

    @mini_app.get("/conflict")
    async def _conflict() -> None:
        raise ConflictError("Trùng", code="HABIT_ALREADY_COMPLETED_TODAY")

    @mini_app.get("/rate-limit")
    async def _rate_limit() -> None:
        raise RateLimitError(retry_after_seconds=45)

    @mini_app.post("/validate")
    async def _validate(body: _SampleValidationBody) -> dict[str, int]:
        return {"amount": body.amount}

    @mini_app.get("/boom")
    async def _boom() -> None:
        raise RuntimeError("sensitive internal trace")

    transport = ASGITransport(app=mini_app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as http:
        res_404 = await http.get("/not-found")
        assert res_404.status_code == 404
        assert res_404.json()["error"]["code"] == "RESOURCE_NOT_FOUND"

        res_409 = await http.get("/conflict")
        assert res_409.status_code == 409
        assert res_409.json()["error"]["code"] == "HABIT_ALREADY_COMPLETED_TODAY"

        res_429 = await http.get("/rate-limit")
        assert res_429.status_code == 429
        assert res_429.headers["Retry-After"] == "45"
        assert res_429.json()["error"]["code"] == "RATE_LIMIT_EXCEEDED"

        res_422 = await http.post("/validate", json={"amount": -5})
        assert res_422.status_code == 422
        body_422 = res_422.json()["error"]
        assert body_422["code"] == "VALIDATION_ERROR"
        assert body_422["details"][0]["field"] == "amount"

        res_500 = await http.get("/boom")
        assert res_500.status_code == 500
        body_500 = res_500.json()["error"]
        assert body_500["code"] == "INTERNAL_SERVER_ERROR"
        assert "sensitive internal trace" not in body_500["message"]
