from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import delete

from app.core.errors import AuthenticationError, NotFoundError
from app.core.security import hash_password, verify_password
from app.db.uow import UnitOfWork
from app.modules.auth.models import User
from app.modules.auth.repository import AuthRepository
from app.modules.auth.schemas import UserPreferenceData, UserProfileData
from app.modules.settings.models import UserPreference
from app.modules.settings.schemas import (
    ChangePasswordRequest,
    DeleteAccountRequest,
    UpdatePreferencesRequest,
    UpdateProfileRequest,
)
from app.shared.timezone import today_in_timezone


class ProfileService:
    """User profile, preferences, password, and account operations strictly scoped to user."""

    def __init__(self, uow: UnitOfWork) -> None:
        self._uow = uow
        self._repo = AuthRepository(uow.session)

    async def get_profile(
        self,
        *,
        current_user_id: uuid.UUID,
        target_user_id: uuid.UUID,
    ) -> UserProfileData:
        if target_user_id != current_user_id:
            raise NotFoundError()
        user = await self._repo.get_user_by_id(current_user_id)
        if user is None:
            raise NotFoundError()
        return UserProfileData.model_validate(user)

    async def update_profile(
        self,
        *,
        user_id: uuid.UUID,
        payload: UpdateProfileRequest,
    ) -> UserProfileData:
        update_avatar = "avatar_url" in payload.model_fields_set
        async with self._uow.transaction():
            user = await self._repo.update_user_profile(
                user_id=user_id,
                display_name=payload.display_name,
                avatar_url=payload.avatar_url,
                update_avatar=update_avatar,
            )
            if user is None:
                raise NotFoundError()
        return UserProfileData.model_validate(user)

    async def get_preferences(self, *, user_id: uuid.UUID) -> UserPreferenceData:
        prefs = await self._repo.get_preferences_by_user_id(user_id)
        if prefs is None:
            async with self._uow.transaction():
                prefs = UserPreference(user_id=user_id)
                self._uow.session.add(prefs)
                await self._uow.session.flush()
        return UserPreferenceData.model_validate(prefs)

    async def update_preferences(
        self,
        *,
        user_id: uuid.UUID,
        payload: UpdatePreferencesRequest,
    ) -> UserPreferenceData:
        prefs = await self._repo.get_preferences_by_user_id(user_id)
        if prefs is None:
            prefs = UserPreference(user_id=user_id)
            self._uow.session.add(prefs)

        fields = payload.model_fields_set
        if "theme" in fields and payload.theme is not None:
            prefs.theme = payload.theme
        if "week_starts_on" in fields and payload.week_starts_on is not None:
            prefs.week_starts_on = payload.week_starts_on
        if (
            "timezone" in fields
            and payload.timezone is not None
            and payload.timezone != prefs.timezone
        ):
            prefs.timezone = payload.timezone
            # Grant 1-day streak grace window when user changes timezone (BR-06.4)
            new_today = today_in_timezone(payload.timezone)
            prefs.timezone_grace_until_date = new_today + timedelta(days=1)
        if "default_timer_mode" in fields and payload.default_timer_mode is not None:
            prefs.default_timer_mode = payload.default_timer_mode
        if "notifications_enabled" in fields and payload.notifications_enabled is not None:
            prefs.notifications_enabled = payload.notifications_enabled
        if "habit_reminders_enabled" in fields and payload.habit_reminders_enabled is not None:
            prefs.habit_reminders_enabled = payload.habit_reminders_enabled
        if "quit_milestones_enabled" in fields and payload.quit_milestones_enabled is not None:
            prefs.quit_milestones_enabled = payload.quit_milestones_enabled
        if "timer_alerts_enabled" in fields and payload.timer_alerts_enabled is not None:
            prefs.timer_alerts_enabled = payload.timer_alerts_enabled
        prefs.updated_at = datetime.now(UTC)

        async with self._uow.transaction():
            await self._uow.session.flush()
        return UserPreferenceData.model_validate(prefs)

    async def change_password(
        self,
        *,
        user_id: uuid.UUID,
        payload: ChangePasswordRequest,
    ) -> None:
        user = await self._repo.get_user_by_id(user_id)
        if user is None:
            raise NotFoundError()
        if not verify_password(payload.current_password, user.password_hash):
            raise AuthenticationError("Mật khẩu hiện tại không chính xác.")

        new_hash = hash_password(payload.new_password)
        async with self._uow.transaction():
            user.password_hash = new_hash
            await self._repo.revoke_all_user_refresh_tokens(user_id)
            await self._uow.session.flush()

    async def delete_account(
        self,
        *,
        user_id: uuid.UUID,
        payload: DeleteAccountRequest,
    ) -> None:
        user = await self._repo.get_user_by_id(user_id)
        if user is None:
            raise NotFoundError()
        if not verify_password(payload.password, user.password_hash):
            raise AuthenticationError("Mật khẩu xác nhận không chính xác.")

        async with self._uow.transaction():
            await self._uow.session.execute(delete(User).where(User.id == user_id))
