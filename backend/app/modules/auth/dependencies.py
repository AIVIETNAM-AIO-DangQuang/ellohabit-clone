from __future__ import annotations

from urllib.parse import urlparse

from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.errors import AuthenticationError, ForbiddenError
from app.core.security import ACCESS_COOKIE_NAME, decode_access_token
from app.db.session import get_db_session
from app.modules.auth.models import User
from app.modules.auth.repository import AuthRepository


def verify_csrf_origin(
    request: Request,
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> None:
    """Defense-in-depth CSRF check validating Origin (or Referer fallback) on mutating requests."""
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return
    allowed = {o.rstrip("/") for o in settings.cors_origin_list}
    origin = request.headers.get("origin")
    if origin is not None:
        if origin.rstrip("/") not in allowed:
            raise ForbiddenError(
                "Nguồn yêu cầu (Origin) không được phép.",
                code="CSRF_VALIDATION_FAILED",
            )
        return
    referer = request.headers.get("referer")
    if referer is not None:
        parsed = urlparse(referer)
        ref_origin = f"{parsed.scheme}://{parsed.netloc}".rstrip("/")
        if ref_origin not in allowed:
            raise ForbiddenError(
                "Nguồn yêu cầu (Referer) không được phép.",
                code="CSRF_VALIDATION_FAILED",
            )


async def get_current_user(
    request: Request,
    session: AsyncSession = Depends(get_db_session),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> User:
    """Authenticate current user from HttpOnly access cookie and return User model."""
    access_token = request.cookies.get(ACCESS_COOKIE_NAME)
    if not access_token:
        raise AuthenticationError(
            "Vui lòng đăng nhập để tiếp tục.",
            code="UNAUTHENTICATED",
        )

    user_id = decode_access_token(access_token, settings=settings)
    repo = AuthRepository(session)
    user = await repo.get_user_by_id(user_id)
    if user is None:
        raise AuthenticationError(
            "Tài khoản không còn tồn tại hoặc phiên không hợp lệ.",
            code="UNAUTHENTICATED",
        )
    return user
