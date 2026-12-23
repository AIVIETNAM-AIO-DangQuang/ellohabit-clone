from __future__ import annotations

import logging
from typing import Literal

from fastapi import APIRouter, Depends, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.db.session import get_db_session
from app.shared.envelopes import SuccessEnvelope, ok

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Health"])


class HealthStatusData(BaseModel):
    status: Literal["ok"]
    service: str
    version: str
    environment: str


class DependencyCheck(BaseModel):
    status: Literal["ok", "disabled", "error"]
    detail: str | None = None


class ReadinessData(BaseModel):
    status: Literal["ready", "degraded"]
    checks: dict[str, DependencyCheck]


@router.get(
    "/health",
    response_model=SuccessEnvelope[HealthStatusData],
    summary="Liveness probe",
)
async def liveness_check(
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[HealthStatusData]:
    return ok(
        HealthStatusData(
            status="ok",
            service=settings.APP_NAME,
            version=settings.APP_VERSION,
            environment=settings.APP_ENV,
        )
    )


@router.get(
    "/health/ready",
    response_model=SuccessEnvelope[ReadinessData],
    summary="Readiness probe (PostgreSQL + optional Redis)",
)
async def readiness_check(
    request: Request,
    session: AsyncSession = Depends(get_db_session),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> JSONResponse:
    checks: dict[str, DependencyCheck] = {}
    is_ready = True

    try:
        await session.execute(text("SELECT 1"))
        checks["database"] = DependencyCheck(status="ok")
    except Exception as exc:
        logger.error("Readiness database check failed", exc_info=exc)
        checks["database"] = DependencyCheck(status="error", detail="Database unreachable")
        is_ready = False

    if settings.REDIS_URL:
        try:
            cache_store = request.app.state.cache_store
            pong = await cache_store.ping()
            checks["redis"] = DependencyCheck(status="ok" if pong else "error")
            if not pong:
                is_ready = False
        except Exception as exc:
            logger.error("Readiness Redis check failed", exc_info=exc)
            checks["redis"] = DependencyCheck(status="error", detail="Redis unreachable")
            is_ready = False
    else:
        checks["redis"] = DependencyCheck(status="disabled", detail="Using in-memory adapter")

    payload = ok(
        ReadinessData(
            status="ready" if is_ready else "degraded",
            checks=checks,
        )
    )
    http_status = status.HTTP_200_OK if is_ready else status.HTTP_503_SERVICE_UNAVAILABLE
    return JSONResponse(status_code=http_status, content=payload.model_dump(mode="json"))
