from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query, status

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData
from app.modules.goals.schemas import (
    GoalCreateRequest,
    GoalData,
    GoalPeriod,
    GoalUpdateRequest,
)
from app.modules.goals.service import GoalService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/goals",
    tags=["Goals"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("", response_model=SuccessEnvelope[list[GoalData]])
async def list_goals(
    period: GoalPeriod | None = Query(default=None),  # noqa: B008
    active_only: bool = Query(default=True),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[list[GoalData]]:
    return ok(
        await GoalService(uow).list_goals(
            user_id=current_user.id,
            period=period,
            active_only=active_only,
        )
    )


@router.post("", status_code=status.HTTP_201_CREATED, response_model=SuccessEnvelope[GoalData])
async def create_goal(
    payload: GoalCreateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[GoalData]:
    return ok(await GoalService(uow).create_goal(user_id=current_user.id, payload=payload))


@router.patch("/{goal_id}", response_model=SuccessEnvelope[GoalData])
async def update_goal(
    goal_id: uuid.UUID,
    payload: GoalUpdateRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[GoalData]:
    return ok(
        await GoalService(uow).update_goal(
            user_id=current_user.id,
            goal_id=goal_id,
            payload=payload,
        )
    )


@router.delete("/{goal_id}", response_model=SuccessEnvelope[MessageData])
async def delete_goal(
    goal_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await GoalService(uow).delete_goal(user_id=current_user.id, goal_id=goal_id)
    return ok(MessageData(message="Đã xóa mục tiêu."))
