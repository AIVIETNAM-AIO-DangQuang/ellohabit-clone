from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

import jwt
import pytest

from app.core.config import Settings
from app.core.errors import AuthenticationError
from app.core.security import (
    create_access_token,
    decode_access_token,
    generate_opaque_token,
    hash_opaque_token,
    hash_password,
    verify_password,
)


def _make_settings() -> Settings:
    return Settings(
        _env_file=None,  # type: ignore[call-arg]
        APP_ENV="test",
        DATABASE_URL="sqlite+aiosqlite:///:memory:",
        JWT_SECRET_KEY="unit-test-secret-key-at-least-32-characters",
    )


def test_argon2id_password_hashing_and_verification() -> None:
    hashed = hash_password("SecurePass123")
    assert hashed.startswith("$argon2id$")
    assert hashed != "SecurePass123"
    assert verify_password("SecurePass123", hashed) is True
    assert verify_password("WrongPass123", hashed) is False
    assert verify_password("SecurePass123", "not-a-valid-hash") is False


def test_opaque_token_generation_and_sha256_hashing() -> None:
    t1 = generate_opaque_token()
    t2 = generate_opaque_token()
    assert t1 != t2
    assert len(t1) >= 32
    h1 = hash_opaque_token(t1)
    assert len(h1) == 64
    assert h1 == hash_opaque_token(t1)


def test_jwt_access_token_roundtrip_and_expiry() -> None:
    settings = _make_settings()
    uid = uuid.uuid4()
    token = create_access_token(user_id=uid, settings=settings)
    assert decode_access_token(token, settings=settings) == uid

    expired_payload = {
        "sub": str(uid),
        "type": "access",
        "exp": int((datetime.now(UTC) - timedelta(minutes=5)).timestamp()),
    }
    expired_token = jwt.encode(
        expired_payload,
        settings.JWT_SECRET_KEY.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )
    with pytest.raises(AuthenticationError) as exc_info:
        decode_access_token(expired_token, settings=settings)
    assert exc_info.value.code == "SESSION_EXPIRED"

    wrong_type_token = jwt.encode(
        {
            "sub": str(uid),
            "type": "refresh",
            "exp": int((datetime.now(UTC) + timedelta(minutes=5)).timestamp()),
        },
        settings.JWT_SECRET_KEY.get_secret_value(),
        algorithm=settings.JWT_ALGORITHM,
    )
    with pytest.raises(AuthenticationError) as exc_info2:
        decode_access_token(wrong_type_token, settings=settings)
    assert exc_info2.value.code == "UNAUTHENTICATED"
