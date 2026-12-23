from __future__ import annotations

import logging
import uuid
from datetime import UTC, datetime, timedelta

from app.core.config import Settings
from app.core.errors import AppError, AuthenticationError, ConflictError, RateLimitError
from app.core.rate_limit import RateLimiter
from app.core.security import (
    create_access_token,
    dummy_verify_password,
    generate_opaque_token,
    hash_opaque_token,
    hash_password,
    needs_password_rehash,
    verify_password,
)
from app.db.uow import UnitOfWork
from app.modules.auth.models import User
from app.modules.auth.repository import AuthRepository
from app.modules.auth.schemas import (
    AuthMeData,
    LoginRequest,
    PasswordResetConfirmRequest,
    RegisterRequest,
    UserPreferenceData,
    UserProfileData,
)

logger = logging.getLogger(__name__)

_PASSWORD_RESET_TTL_MINUTES = 30


class AuthService:
    """Application service orchestrating registration, login, token rotation, and reset."""

    def __init__(
        self,
        *,
        uow: UnitOfWork,
        settings: Settings,
        rate_limiter: RateLimiter,
    ) -> None:
        self._uow = uow
        self._repo = AuthRepository(uow.session)
        self._settings = settings
        self._rate_limiter = rate_limiter

    async def register(
        self,
        payload: RegisterRequest,
        *,
        client_ip: str,
    ) -> tuple[AuthMeData, str, str]:
        rl = await self._rate_limiter.check(
            f"auth:register:{client_ip}",
            limit=5,
            window_seconds=3600,
        )
        if not rl.allowed:
            raise RateLimitError(rl.retry_after_seconds)

        existing = await self._repo.get_user_by_email(payload.email)
        if existing is not None:
            raise ConflictError(
                "Không thể hoàn tất đăng ký với địa chỉ email này.",
                code="EMAIL_ALREADY_EXISTS",
            )

        pw_hash = hash_password(payload.password)
        raw_refresh = generate_opaque_token()
        refresh_hash = hash_opaque_token(raw_refresh)
        expires_at = datetime.now(UTC) + timedelta(days=self._settings.REFRESH_TOKEN_EXPIRE_DAYS)

        async with self._uow.transaction():
            user, preferences = await self._repo.create_user_with_preferences(
                email=payload.email,
                password_hash=pw_hash,
                display_name=payload.display_name,
                timezone=payload.timezone,
            )
            await self._repo.create_refresh_token(
                user_id=user.id,
                family_id=uuid.uuid4(),
                token_hash=refresh_hash,
                expires_at=expires_at,
            )

        access_token = create_access_token(user_id=user.id, settings=self._settings)
        return (
            AuthMeData(
                user=UserProfileData.model_validate(user),
                preferences=UserPreferenceData.model_validate(preferences),
            ),
            access_token,
            raw_refresh,
        )

    async def login(
        self,
        payload: LoginRequest,
        *,
        client_ip: str,
    ) -> tuple[AuthMeData, str, str]:
        rl = await self._rate_limiter.check(
            f"auth:login:{client_ip}:{payload.email}",
            limit=10,
            window_seconds=900,
        )
        if not rl.allowed:
            raise RateLimitError(rl.retry_after_seconds)

        user = await self._repo.get_user_by_email(payload.email)
        if user is None:
            dummy_verify_password(payload.password)
            raise AuthenticationError(
                "Email hoặc mật khẩu không chính xác.",
                code="INVALID_CREDENTIALS",
            )

        if not verify_password(payload.password, user.password_hash):
            raise AuthenticationError(
                "Email hoặc mật khẩu không chính xác.",
                code="INVALID_CREDENTIALS",
            )

        raw_refresh = generate_opaque_token()
        refresh_hash = hash_opaque_token(raw_refresh)
        expires_at = datetime.now(UTC) + timedelta(days=self._settings.REFRESH_TOKEN_EXPIRE_DAYS)

        async with self._uow.transaction():
            if needs_password_rehash(user.password_hash):
                await self._repo.update_user_password(
                    user_id=user.id,
                    password_hash=hash_password(payload.password),
                )
            await self._repo.create_refresh_token(
                user_id=user.id,
                family_id=uuid.uuid4(),
                token_hash=refresh_hash,
                expires_at=expires_at,
            )

        preferences = await self._repo.get_preferences_by_user_id(user.id)
        if preferences is None:
            raise AppError(
                code="INTERNAL_SERVER_ERROR",
                message="Thiếu cấu hình mặc định của người dùng.",
                status_code=500,
            )

        access_token = create_access_token(user_id=user.id, settings=self._settings)
        return (
            AuthMeData(
                user=UserProfileData.model_validate(user),
                preferences=UserPreferenceData.model_validate(preferences),
            ),
            access_token,
            raw_refresh,
        )

    async def refresh_session(self, raw_refresh_token: str | None) -> tuple[str, str]:
        if not raw_refresh_token:
            raise AuthenticationError(
                "Phiên làm việc không tồn tại.",
                code="SESSION_EXPIRED",
            )

        token_hash = hash_opaque_token(raw_refresh_token)
        stored = await self._repo.get_refresh_token_by_hash(token_hash)
        if stored is None:
            raise AuthenticationError(
                "Phiên làm việc không hợp lệ.",
                code="SESSION_EXPIRED",
            )

        now = datetime.now(UTC)
        if stored.revoked_at is not None:
            # Refresh token reuse detected -> revoke entire token family
            async with self._uow.transaction():
                await self._repo.revoke_refresh_family(stored.family_id)
            logger.warning(
                "Refresh token reuse detected; revoked entire token family",
                extra={"extra_fields": {"user_id": str(stored.user_id)}},
            )
            raise AuthenticationError(
                "Phát hiện phiên bất thường. Vui lòng đăng nhập lại.",
                code="SESSION_EXPIRED",
            )

        expires_at = (
            stored.expires_at
            if stored.expires_at.tzinfo is not None
            else stored.expires_at.replace(tzinfo=UTC)
        )
        if expires_at <= now:
            raise AuthenticationError(
                "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
                code="SESSION_EXPIRED",
            )

        new_raw_refresh = generate_opaque_token()
        new_hash = hash_opaque_token(new_raw_refresh)
        new_expires_at = now + timedelta(days=self._settings.REFRESH_TOKEN_EXPIRE_DAYS)

        async with self._uow.transaction():
            await self._repo.revoke_refresh_token(stored.id)
            await self._repo.create_refresh_token(
                user_id=stored.user_id,
                family_id=stored.family_id,
                token_hash=new_hash,
                expires_at=new_expires_at,
            )

        new_access = create_access_token(user_id=stored.user_id, settings=self._settings)
        return new_access, new_raw_refresh

    async def logout(self, raw_refresh_token: str | None) -> None:
        if not raw_refresh_token:
            return
        stored = await self._repo.get_refresh_token_by_hash(hash_opaque_token(raw_refresh_token))
        if stored is not None and stored.revoked_at is None:
            async with self._uow.transaction():
                await self._repo.revoke_refresh_token(stored.id)

    async def get_me(self, user: User) -> AuthMeData:
        preferences = await self._repo.get_preferences_by_user_id(user.id)
        if preferences is None:
            raise AppError(
                code="INTERNAL_SERVER_ERROR",
                message="Thiếu cấu hình người dùng.",
                status_code=500,
            )
        return AuthMeData(
            user=UserProfileData.model_validate(user),
            preferences=UserPreferenceData.model_validate(preferences),
        )

    async def request_password_reset(self, email: str, *, client_ip: str) -> str | None:
        rl = await self._rate_limiter.check(
            f"auth:reset:{client_ip}:{email}",
            limit=5,
            window_seconds=3600,
        )
        if not rl.allowed:
            raise RateLimitError(rl.retry_after_seconds)

        user = await self._repo.get_user_by_email(email)
        if user is None:
            return None

        raw_token = generate_opaque_token()
        token_hash = hash_opaque_token(raw_token)
        expires_at = datetime.now(UTC) + timedelta(minutes=_PASSWORD_RESET_TTL_MINUTES)

        async with self._uow.transaction():
            await self._repo.invalidate_active_password_reset_tokens(user.id)
            await self._repo.create_password_reset_token(
                user_id=user.id,
                token_hash=token_hash,
                expires_at=expires_at,
            )

        if self._settings.MAIL_MODE == "console" and self._settings.APP_ENV == "development":
            logger.info(
                "Password reset link generated (development console mode)",
                extra={"extra_fields": {"email": user.email, "reset_token": raw_token}},
            )
        return raw_token

    async def confirm_password_reset(self, payload: PasswordResetConfirmRequest) -> None:
        token_hash = hash_opaque_token(payload.token)
        record = await self._repo.get_password_reset_token_by_hash(token_hash)
        now = datetime.now(UTC)

        if record is None or record.used_at is not None:
            raise AppError(
                code="INVALID_RESET_TOKEN",
                message="Mã khôi phục mật khẩu không hợp lệ hoặc đã được sử dụng.",
                status_code=400,
            )

        expires_at = (
            record.expires_at
            if record.expires_at.tzinfo is not None
            else record.expires_at.replace(tzinfo=UTC)
        )
        if expires_at <= now:
            raise AppError(
                code="EXPIRED_RESET_TOKEN",
                message="Mã khôi phục mật khẩu đã hết hạn. Vui lòng yêu cầu mã mới.",
                status_code=400,
            )

        new_hash = hash_password(payload.new_password)
        async with self._uow.transaction():
            await self._repo.mark_password_reset_token_used(record.id)
            await self._repo.update_user_password(user_id=record.user_id, password_hash=new_hash)
            await self._repo.revoke_all_user_refresh_tokens(record.user_id)
