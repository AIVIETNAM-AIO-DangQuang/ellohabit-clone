from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

from app.core.logging import request_id_ctx_var
from app.shared.envelopes import ErrorBody, ErrorDetail, ErrorEnvelope

logger = logging.getLogger(__name__)


class AppError(Exception):
    """Base application/domain error mapped consistently to HTTP ErrorEnvelope."""

    def __init__(
        self,
        *,
        code: str,
        message: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
        details: list[ErrorDetail] | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or []
        self.headers = headers or {}


class ValidationDomainError(AppError):
    def __init__(
        self,
        message: str,
        *,
        code: str = "VALIDATION_ERROR",
        details: list[ErrorDetail] | None = None,
    ) -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            details=details,
        )


class AuthenticationError(AppError):
    def __init__(
        self,
        message: str = "Yêu cầu xác thực hợp lệ.",
        *,
        code: str = "UNAUTHENTICATED",
    ) -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_401_UNAUTHORIZED,
        )


class ForbiddenError(AppError):
    def __init__(
        self,
        message: str = "Bạn không có quyền thực hiện thao tác này.",
        *,
        code: str = "FORBIDDEN",
    ) -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_403_FORBIDDEN,
        )


class NotFoundError(AppError):
    def __init__(
        self,
        message: str = "Không tìm thấy tài nguyên yêu cầu.",
        *,
        code: str = "RESOURCE_NOT_FOUND",
    ) -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_404_NOT_FOUND,
        )


class ConflictError(AppError):
    def __init__(
        self,
        message: str,
        *,
        code: str = "CONFLICT",
        details: list[ErrorDetail] | None = None,
    ) -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_409_CONFLICT,
            details=details,
        )


class RateLimitError(AppError):
    def __init__(
        self,
        retry_after_seconds: int,
        message: str = "Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau.",
    ) -> None:
        super().__init__(
            code="RATE_LIMIT_EXCEEDED",
            message=message,
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            headers={"Retry-After": str(max(1, retry_after_seconds))},
        )


def _build_error_response(
    *,
    status_code: int,
    code: str,
    message: str,
    details: list[ErrorDetail] | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    envelope = ErrorEnvelope(
        error=ErrorBody(
            code=code,
            message=message,
            details=details or [],
            request_id=request_id_ctx_var.get(),
        )
    )
    return JSONResponse(
        status_code=status_code,
        content=envelope.model_dump(mode="json"),
        headers=headers,
    )


def _map_integrity_error(exc: IntegrityError) -> tuple[int, str, str]:
    raw_msg = str(exc.orig).lower() if exc.orig else str(exc).lower()
    if "uq_habit_entries_binary_day" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "HABIT_ALREADY_COMPLETED_TODAY",
            "Thói quen này đã được đánh dấu hoàn thành trong ngày đã chọn.",
        )
    if "uq_habit_entries_skipped_day" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "HABIT_ALREADY_SKIPPED",
            "Ngày này đã được đánh dấu bỏ qua.",
        )
    if "uq_tasks_recurrence_occurrence" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "DUPLICATE_RECURRENCE_OCCURRENCE",
            "Công việc lặp cho ngày này đã tồn tại.",
        )
    if "idempotency" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "IDEMPOTENCY_CONFLICT",
            "Yêu cầu trùng lặp đã được xử lý trước đó.",
        )
    if "lower_name" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "DUPLICATE_NAME",
            "Tên mục này đã tồn tại.",
        )
    if "users_email" in raw_msg or "lower(email" in raw_msg:
        return (
            status.HTTP_409_CONFLICT,
            "EMAIL_ALREADY_EXISTS",
            "Không thể hoàn tất đăng ký với địa chỉ email này.",
        )
    return (
        status.HTTP_409_CONFLICT,
        "DATA_INTEGRITY_CONFLICT",
        "Dữ liệu vi phạm ràng buộc toàn vẹn.",
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Register global FastAPI exception handlers returning ErrorEnvelope."""

    @app.exception_handler(AppError)
    async def _handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        return _build_error_response(
            status_code=exc.status_code,
            code=exc.code,
            message=exc.message,
            details=exc.details,
            headers=exc.headers,
        )

    @app.exception_handler(RequestValidationError)
    async def _handle_validation_error(
        _request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        details: list[ErrorDetail] = []
        for err in exc.errors():
            loc_parts = [str(part) for part in err.get("loc", []) if part != "body"]
            field_name = ".".join(loc_parts) if loc_parts else "request"
            details.append(
                ErrorDetail(
                    field=field_name,
                    reason=str(err.get("msg", "invalid value")),
                )
            )
        return _build_error_response(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            code="VALIDATION_ERROR",
            message="Dữ liệu đầu vào không hợp lệ.",
            details=details,
        )

    @app.exception_handler(IntegrityError)
    async def _handle_integrity_error(
        _request: Request,
        exc: IntegrityError,
    ) -> JSONResponse:
        status_code, code, message = _map_integrity_error(exc)
        logger.warning(
            "Database integrity violation mapped to API error",
            extra={"extra_fields": {"error_code": code}},
        )
        return _build_error_response(
            status_code=status_code,
            code=code,
            message=message,
        )

    @app.exception_handler(Exception)
    async def _handle_unexpected_error(
        request: Request,
        exc: Exception,
    ) -> JSONResponse:
        logger.exception(
            "Unhandled server exception",
            exc_info=exc,
            extra={"extra_fields": {"path": str(request.url.path), "method": request.method}},
        )
        return _build_error_response(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            code="INTERNAL_SERVER_ERROR",
            message="Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.",
        )


def serialize_safe_context(data: dict[str, Any]) -> dict[str, Any]:
    """Strip sensitive keys before logging request or domain context."""
    redacted_keys = {"password", "password_hash", "token", "secret", "authorization", "cookie"}
    return {
        key: ("***REDACTED***" if key.lower() in redacted_keys else value)
        for key, value in data.items()
    }
