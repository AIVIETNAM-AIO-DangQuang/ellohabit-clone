from __future__ import annotations

import logging
import time
import uuid
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from app.core.cache import create_cache_store
from app.core.config import Settings, get_settings
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging, request_id_ctx_var
from app.core.rate_limit import create_rate_limiter
from app.db.session import dispose_db_engine, init_db_engine
from app.modules.analytics.router import router as analytics_router
from app.modules.auth.router import router as auth_router
from app.modules.calendar.router import router as calendar_router
from app.modules.dashboard.router import router as dashboard_router
from app.modules.goals.router import router as goals_router
from app.modules.habits.router import categories_router, habits_router
from app.modules.health.router import router as health_router
from app.modules.journal.router import router as journal_router
from app.modules.notifications.router import router as notifications_router
from app.modules.quit_tracker.router import router as quit_tracker_router
from app.modules.settings.router import router as settings_router
from app.modules.tasks.router import task_lists_router, tasks_router
from app.modules.timer.router import router as timer_router

logger = logging.getLogger(__name__)


def create_app(settings: Settings | None = None) -> FastAPI:
    """Application factory for FastAPI enabling clean test & environment isolation."""
    cfg = settings or get_settings()
    configure_logging(level=cfg.LOG_LEVEL, json_format=cfg.LOG_JSON)

    @asynccontextmanager
    async def lifespan(application: FastAPI) -> AsyncIterator[None]:
        init_db_engine(cfg)
        application.state.settings = cfg
        application.state.cache_store = create_cache_store(cfg.REDIS_URL)
        application.state.rate_limiter = create_rate_limiter(cfg.REDIS_URL)
        logger.info(
            "Backend application started",
            extra={"extra_fields": {"environment": cfg.APP_ENV, "version": cfg.APP_VERSION}},
        )
        try:
            yield
        finally:
            await dispose_db_engine()
            logger.info("Backend application stopped")

    application = FastAPI(
        title=cfg.APP_NAME,
        version=cfg.APP_VERSION,
        debug=cfg.DEBUG,
        docs_url="/docs" if cfg.APP_ENV != "production" else None,
        redoc_url="/redoc" if cfg.APP_ENV != "production" else None,
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Idempotency-Key", "X-Request-ID"],
    )

    @application.middleware("http")
    async def request_context_middleware(request: Request, call_next: object) -> Response:
        req_id = request.headers.get("X-Request-ID") or f"req_{uuid.uuid4().hex[:12]}"
        token = request_id_ctx_var.set(req_id)
        started = time.perf_counter()
        try:
            response: Response = await call_next(request)  # type: ignore[operator]
            elapsed_ms = round((time.perf_counter() - started) * 1000, 2)
            response.headers["X-Request-ID"] = req_id
            response.headers["X-Content-Type-Options"] = "nosniff"
            response.headers["X-Frame-Options"] = "DENY"
            response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
            response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
            if request.url.path.startswith("/api/v1/auth"):
                response.headers["Cache-Control"] = "no-store"
            if cfg.APP_ENV in ("staging", "production"):
                response.headers["Strict-Transport-Security"] = (
                    "max-age=31536000; includeSubDomains"
                )
            logger.info(
                "HTTP request completed",
                extra={
                    "extra_fields": {
                        "method": request.method,
                        "path": request.url.path,
                        "status_code": response.status_code,
                        "duration_ms": elapsed_ms,
                    }
                },
            )
            return response
        finally:
            request_id_ctx_var.reset(token)

    register_exception_handlers(application)
    application.include_router(health_router, prefix="/api/v1")
    application.include_router(auth_router, prefix="/api/v1")
    application.include_router(settings_router, prefix="/api/v1")
    application.include_router(categories_router, prefix="/api/v1")
    application.include_router(habits_router, prefix="/api/v1")
    application.include_router(analytics_router, prefix="/api/v1")
    application.include_router(task_lists_router, prefix="/api/v1")
    application.include_router(tasks_router, prefix="/api/v1")
    application.include_router(dashboard_router, prefix="/api/v1")
    application.include_router(calendar_router, prefix="/api/v1")
    application.include_router(goals_router, prefix="/api/v1")
    application.include_router(journal_router, prefix="/api/v1")
    application.include_router(timer_router, prefix="/api/v1")
    application.include_router(quit_tracker_router, prefix="/api/v1")
    application.include_router(notifications_router, prefix="/api/v1")

    return application


app = create_app()
