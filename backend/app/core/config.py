from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

EnvironmentName = Literal["development", "test", "staging", "production"]
SameSitePolicy = Literal["lax", "strict", "none"]
MailMode = Literal["console", "smtp"]

_PLACEHOLDER_SECRET_MARKERS = (
    "replace-with",
    "changeme",
    "change_me",
    "secret-key",
    "default-secret",
)


class Settings(BaseSettings):
    """Centralized, environment-specific application configuration.

    All sensitive values must be provided through environment variables or
    local untracked `.env` files — never hardcoded in source code.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # Application
    APP_ENV: EnvironmentName = "development"
    APP_NAME: str = "HelloHabit Clone API"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    LOG_LEVEL: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"] = "INFO"
    LOG_JSON: bool = True

    # Database (PostgreSQL Async)
    DATABASE_URL: str = Field(
        ...,
        description="SQLAlchemy async database URL (e.g. postgresql+asyncpg://...)",
    )
    TEST_DATABASE_URL: str | None = None
    DB_POOL_SIZE: int = Field(default=5, ge=1, le=50)
    DB_MAX_OVERFLOW: int = Field(default=10, ge=0, le=100)
    DB_ECHO: bool = False

    # Security & Auth (loaded strictly from environment)
    JWT_SECRET_KEY: SecretStr = Field(
        ...,
        description="Signing key for JWT access tokens (>= 32 characters).",
    )
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=15, ge=1, le=60)
    REFRESH_TOKEN_EXPIRE_DAYS: int = Field(default=14, ge=1, le=90)
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: SameSitePolicy = "lax"
    COOKIE_DOMAIN: str | None = None

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000"

    # Optional Redis
    REDIS_URL: str | None = None

    # Mail
    MAIL_MODE: MailMode = "console"
    SMTP_HOST: str | None = None
    SMTP_PORT: int = Field(default=587, ge=1, le=65535)
    SMTP_USER: str | None = None
    SMTP_PASSWORD: SecretStr | None = None
    MAIL_FROM: str = "no-reply@hellohabit.local"

    @field_validator(
        "REDIS_URL",
        "COOKIE_DOMAIN",
        "TEST_DATABASE_URL",
        "SMTP_HOST",
        "SMTP_USER",
        mode="before",
    )
    @classmethod
    def _empty_str_to_none(cls, value: str | None) -> str | None:
        if isinstance(value, str) and value.strip() == "":
            return None
        return value

    @field_validator("JWT_SECRET_KEY")
    @classmethod
    def _validate_jwt_secret_length(cls, value: SecretStr) -> SecretStr:
        raw = value.get_secret_value().strip()
        if len(raw) < 32:
            raise ValueError("JWT_SECRET_KEY must be at least 32 characters long.")
        return value

    @model_validator(mode="after")
    def _validate_environment_constraints(self) -> Settings:
        origins = self.cors_origin_list
        if "*" in origins:
            raise ValueError(
                "CORS_ORIGINS cannot contain wildcard '*' when credentialed cookies are enabled."
            )
        if self.APP_ENV in ("staging", "production"):
            secret_lower = self.JWT_SECRET_KEY.get_secret_value().lower()
            if any(marker in secret_lower for marker in _PLACEHOLDER_SECRET_MARKERS):
                raise ValueError(
                    "JWT_SECRET_KEY cannot use a placeholder value in staging/production."
                )
            if not self.COOKIE_SECURE:
                raise ValueError("COOKIE_SECURE must be True in staging/production.")
            if self.DEBUG:
                raise ValueError("DEBUG must be False in staging/production.")
            if not origins:
                raise ValueError("CORS_ORIGINS must specify at least one explicit origin.")
            if self.APP_ENV == "production" and any(
                not origin.startswith("https://") for origin in origins
            ):
                raise ValueError("All CORS_ORIGINS entries must use https:// in production.")
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

    @property
    def effective_database_url(self) -> str:
        if self.APP_ENV == "test" and self.TEST_DATABASE_URL:
            return self.TEST_DATABASE_URL
        return self.DATABASE_URL


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached Settings instance (call `get_settings.cache_clear()` in tests)."""
    return Settings()
