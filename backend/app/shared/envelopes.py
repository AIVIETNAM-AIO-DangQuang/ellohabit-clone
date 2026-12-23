from __future__ import annotations

from typing import Generic, TypeVar

from pydantic import BaseModel, Field

from app.core.logging import request_id_ctx_var

T = TypeVar("T")


class PaginationMeta(BaseModel):
    limit: int
    next_cursor: str | None = None
    has_more: bool = False


class ResponseMeta(BaseModel):
    request_id: str = Field(default_factory=lambda: request_id_ctx_var.get())
    pagination: PaginationMeta | None = None


class SuccessEnvelope(BaseModel, Generic[T]):
    data: T
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


class ErrorDetail(BaseModel):
    field: str
    reason: str


class ErrorBody(BaseModel):
    code: str
    message: str
    details: list[ErrorDetail] = Field(default_factory=list)
    request_id: str


class ErrorEnvelope(BaseModel):
    error: ErrorBody


def ok(data: T, *, pagination: PaginationMeta | None = None) -> SuccessEnvelope[T]:
    """Wrap any response payload in the standard SuccessEnvelope."""
    return SuccessEnvelope(
        data=data,
        meta=ResponseMeta(
            request_id=request_id_ctx_var.get(),
            pagination=pagination,
        ),
    )
