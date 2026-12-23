from __future__ import annotations

import hashlib
import secrets
import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from fastapi import Response

from app.core.config import Settings
from app.core.errors import AuthenticationError

ACCESS_COOKIE_NAME = "hh_access_token"
REFRESH_COOKIE_NAME = "hh_refresh_token"

_password_hasher = PasswordHasher(
    time_cost=3,
    memory_cost=65536,
    parallelism=2,
)

# Pre-computed valid Argon2id hash used to equalize timing when login email does not exist
_DUMMY_PASSWORD_HASH: str = _password_hasher.hash("dummy-constant-time-verification-value")


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using Argon2id."""
    return _password_hasher.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against an Argon2id hash."""
    try:
        return bool(_password_hasher.verify(password_hash, plain_password))
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def dummy_verify_password(plain_password: str) -> None:
    """Perform a constant-time dummy Argon2id check to prevent email timing enumeration."""
    verify_password(plain_password, _DUMMY_PASSWORD_HASH)


def needs_password_rehash(password_hash: str) -> bool:
    return bool(_password_hasher.check_needs_rehash(password_hash))


def generate_opaque_token() -> str:
    """Generate a cryptographically secure 256-bit URL-safe opaque token."""
    return secrets.token_urlsafe(32)


def hash_opaque_token(raw_token: str) -> str:
    """Hash an opaque token with SHA-256 (hex 64 chars) before database storage."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_access_token(*, user_id: uuid.UUID, settings: Settings) -> str:
    """Sign a short-lived JWT access token (`sub=user_id`, `type=access`)."""
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "type": "access",
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)).timestamp()),
    }
    return str(
        jwt.encode(
            payload,
            settings.JWT_SECRET_KEY.get_secret_value(),
            algorithm=settings.JWT_ALGORITHM,
        )
    )


def decode_access_token(token: str, *, settings: Settings) -> uuid.UUID:
    """Verify JWT signature, expiry, and type; return the authenticated user UUID."""
    try:
        decoded = jwt.decode(
            token,
            settings.JWT_SECRET_KEY.get_secret_value(),
            algorithms=[settings.JWT_ALGORITHM],
            options={"require": ["sub", "exp", "type"]},
        )
    except jwt.ExpiredSignatureError as exc:
        raise AuthenticationError(
            "Phiên đăng nhập đã hết hạn. Vui lòng làm mới hoặc đăng nhập lại.",
            code="SESSION_EXPIRED",
        ) from exc
    except jwt.InvalidTokenError as exc:
        raise AuthenticationError(
            "Thông tin xác thực không hợp lệ.",
            code="UNAUTHENTICATED",
        ) from exc

    if decoded.get("type") != "access":
        raise AuthenticationError("Loại token không hợp lệ.", code="UNAUTHENTICATED")

    try:
        return uuid.UUID(str(decoded["sub"]))
    except ValueError as exc:
        raise AuthenticationError("Định danh phiên không hợp lệ.", code="UNAUTHENTICATED") from exc


def set_auth_cookies(
    response: Response,
    *,
    access_token: str,
    refresh_token: str,
    settings: Settings,
) -> None:
    """Attach HttpOnly access and refresh cookies to an HTTP response."""
    access_max_age = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    refresh_max_age = settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60

    response.set_cookie(
        key=ACCESS_COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        domain=settings.COOKIE_DOMAIN,
        path="/",
        max_age=access_max_age,
    )
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        domain=settings.COOKIE_DOMAIN,
        path="/api/v1/auth",
        max_age=refresh_max_age,
    )


def clear_auth_cookies(response: Response, *, settings: Settings) -> None:
    """Clear HttpOnly authentication cookies on logout or account deletion."""
    response.delete_cookie(
        key=ACCESS_COOKIE_NAME,
        path="/",
        domain=settings.COOKIE_DOMAIN,
    )
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path="/api/v1/auth",
        domain=settings.COOKIE_DOMAIN,
    )
