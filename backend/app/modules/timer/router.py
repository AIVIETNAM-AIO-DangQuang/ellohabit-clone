from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Header, Query, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.timer.schemas import TimerSessionCreateRequest, TimerSessionData
from app.modules.timer.service import TimerService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/timer",
    tags=["Timer"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("/sessions", response_model=SuccessEnvelope[list[TimerSessionData]])
async def list_timer_sessions(
    habit_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[TimerSessionData]]:
    return ok(
        await TimerService(uow).list_sessions(
            user_id=current_user.id,
            habit_id=habit_id,
            limit=limit,
        )
    )


@router.post(
    "/sessions",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[TimerSessionData],
)
async def create_timer_session(
    payload: TimerSessionCreateRequest,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[TimerSessionData]:
    return ok(
        await TimerService(uow).create_session(
            user_id=current_user.id,
            payload=payload,
            idempotency_key=idempotency_key,
        )
    )


@router.delete("/sessions/{session_id}", response_model=SuccessEnvelope[MessageData])
async def delete_timer_session(
    session_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await TimerService(uow).delete_session(user_id=current_user.id, session_id=session_id)
    return ok(MessageData(message="Đã xóa phiên đếm giờ."))
