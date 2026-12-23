from __future__ import annotations

import re
from typing import Literal
from urllib.parse import urlparse
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import BaseModel, Field, field_validator

_PASSWORD_HAS_LETTER = re.compile(r"[A-Za-z]")
_PASSWORD_HAS_DIGIT = re.compile(r"\d")


class UpdateProfileRequest(BaseModel):
    display_name: str | None = Field(default=None, min_length=1, max_length=80)
    avatar_url: str | None = Field(default=None, max_length=512)

    @field_validator("display_name")
    @classmethod
    def _clean_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Tên hiển thị không được để trống.")
        return cleaned

    @field_validator("avatar_url")
    @classmethod
    def _validate_avatar_url(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if cleaned == "":
            return None
        parsed = urlparse(cleaned)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            raise ValueError(
                "Đường dẫn ảnh đại diện phải sử dụng giao thức http hoặc https hợp lệ."
            )
        return cleaned


class UpdatePreferencesRequest(BaseModel):
    theme: Literal["system", "light", "dark"] | None = None
    week_starts_on: Literal["monday", "sunday"] | None = None
    timezone: str | None = Field(default=None, min_length=1, max_length=64)
    default_timer_mode: Literal["stopwatch", "countdown"] | None = None
    notifications_enabled: bool | None = None
    habit_reminders_enabled: bool | None = None
    quit_milestones_enabled: bool | None = None
    timer_alerts_enabled: bool | None = None

    @field_validator("timezone")
    @classmethod
    def _validate_iana_tz(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        try:
            ZoneInfo(cleaned)
        except (ZoneInfoNotFoundError, KeyError, ValueError) as exc:
            raise ValueError("Múi giờ IANA không hợp lệ (ví dụ: Asia/Ho_Chi_Minh, UTC).") from exc
        return cleaned


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def _validate_password_strength(cls, value: str) -> str:
        if not _PASSWORD_HAS_LETTER.search(value) or not _PASSWORD_HAS_DIGIT.search(value):
            raise ValueError("Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.")
        return value


class DeleteAccountRequest(BaseModel):
    password: str = Field(min_length=1, max_length=128)
