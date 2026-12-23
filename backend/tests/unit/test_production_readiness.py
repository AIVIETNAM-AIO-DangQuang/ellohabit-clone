from __future__ import annotations

import json
import logging

import pytest
from httpx import ASGITransport, AsyncClient
from pydantic import ValidationError

from app.core.config import Settings
from app.core.errors import serialize_safe_context
from app.core.logging import JsonLogFormatter, request_id_ctx_var
from app.db.session import prepare_async_database_url
from app.main import create_app


def test_prepare_async_database_url_normalizes_neon_ssl_connection_string() -> None:
    raw = "postgresql://user:pass@ep-cool.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    cleaned, connect_args = prepare_async_database_url(raw)
    assert cleaned == "postgresql+asyncpg://user:pass@ep-cool.ap-southeast-1.aws.neon.tech/neondb"
    assert connect_args == {"ssl": "require"}


def _valid_prod_kwargs() -> dict[str, object]:
    return {
        "APP_ENV": "production",
        "DEBUG": False,
        "LOG_JSON": True,
        "DATABASE_URL": "postgresql+asyncpg://prod:strongpass@postgres:5432/hellohabit_prod",
        "JWT_SECRET_KEY": "a" * 64,
        "COOKIE_SECURE": True,
        "CORS_ORIGINS": "https://app.example.com",
    }


def test_production_settings_accepts_hardened_configuration() -> None:
    cfg = Settings(**_valid_prod_kwargs())  # type: ignore[arg-type]
    assert cfg.APP_ENV == "production"
    assert cfg.COOKIE_SECURE is True
    assert cfg.cors_origin_list == ["https://app.example.com"]


@pytest.mark.parametrize(
    ("override", "expected_fragment"),
    [
        ({"JWT_SECRET_KEY": "CHANGE_ME_GENERATE_64_HEX_CHARS_WITH_OPENSSL_RAND"}, "placeholder"),
        ({"COOKIE_SECURE": False}, "COOKIE_SECURE"),
        ({"DEBUG": True}, "DEBUG"),
        ({"CORS_ORIGINS": "*"}, "wildcard"),
        ({"CORS_ORIGINS": "http://app.example.com"}, "https://"),
    ],
)
def test_production_settings_rejects_insecure_configurations(
    override: dict[str, object],
    expected_fragment: str,
) -> None:
    kwargs = {**_valid_prod_kwargs(), **override}
    with pytest.raises(ValidationError) as exc_info:
        Settings(**kwargs)  # type: ignore[arg-type]
    assert expected_fragment.lower() in str(exc_info.value).lower()


def test_structured_json_formatter_emits_parseable_json_with_request_id() -> None:
    formatter = JsonLogFormatter()
    token = request_id_ctx_var.set("req_prod_test_123")
    try:
        record = logging.LogRecord(
            name="app.test",
            level=logging.INFO,
            pathname=__file__,
            lineno=1,
            msg="Deployment check ok",
            args=(),
            exc_info=None,
        )
        record.request_id = request_id_ctx_var.get()
        record.extra_fields = {"status_code": 200, "duration_ms": 4.2}
        rendered = formatter.format(record)
    finally:
        request_id_ctx_var.reset(token)

    parsed = json.loads(rendered)
    assert parsed["level"] == "INFO"
    assert parsed["request_id"] == "req_prod_test_123"
    assert parsed["message"] == "Deployment check ok"
    assert parsed["status_code"] == 200
    assert "timestamp" in parsed


def test_serialize_safe_context_redacts_secrets() -> None:
    safe = serialize_safe_context(
        {
            "email": "user@example.com",
            "password": "my-secret-password",
            "token": "jwt-token-value",
            "authorization": "Bearer xyz",
        }
    )
    assert safe["email"] == "user@example.com"
    assert safe["password"] == "***REDACTED***"
    assert safe["token"] == "***REDACTED***"
    assert safe["authorization"] == "***REDACTED***"


@pytest.mark.asyncio
async def test_production_app_exposes_security_headers_and_hides_docs() -> None:
    prod_settings = Settings(
        **{
            **_valid_prod_kwargs(),
            "DATABASE_URL": "sqlite+aiosqlite:///:memory:",
        }  # type: ignore[arg-type]
    )
    app = create_app(prod_settings)
    assert app.docs_url is None
    assert app.redoc_url is None

    async with AsyncClient(transport=ASGITransport(app=app), base_url="https://api.test") as client:
        health_res = await client.get("/api/v1/health")
        assert health_res.status_code == 200
        assert health_res.headers["X-Content-Type-Options"] == "nosniff"
        assert health_res.headers["X-Frame-Options"] == "DENY"
        assert health_res.headers["Referrer-Policy"] == "strict-origin-when-cross-origin"
        assert "camera=()" in health_res.headers["Permissions-Policy"]
        assert "max-age=31536000" in health_res.headers["Strict-Transport-Security"]
        assert health_res.headers["X-Request-ID"].startswith("req_")

        auth_res = await client.get("/api/v1/auth/me")
        assert auth_res.status_code == 401
        assert auth_res.headers.get("Cache-Control") == "no-store"
