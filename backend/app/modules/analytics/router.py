from __future__ import annotations

import uuid
from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, Query

from app.db.uow import UnitOfWork, get_uow
from app.modules.analytics.schemas import HabitAnalyticsData, HabitReportsData
from app.modules.analytics.service import AnalyticsService
from app.modules.auth.dependencies import get_current_user
from app.modules.auth.models import User
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/habits/{habit_id}", response_model=SuccessEnvelope[HabitAnalyticsData])
async def get_habit_analytics(
    habit_id: uuid.UUID,
    timeframe: Literal["day", "week", "month", "year", "all"] = Query(default="month"),
    anchor_date: date | None = Query(default=None),  # noqa: B008
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitAnalyticsData]:
    return ok(
        await AnalyticsService(uow).get_habit_analytics(
            user_id=current_user.id,
            habit_id=habit_id,
            timeframe=timeframe,
            anchor_date=anchor_date,
        )
    )


@router.get("/reports", response_model=SuccessEnvelope[HabitReportsData])
async def get_habit_reports(
    view: Literal["week", "month", "year"] = Query(default="month"),
    anchor_date: date | None = Query(default=None),  # noqa: B008
    category_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[HabitReportsData]:
    return ok(
        await AnalyticsService(uow).get_reports(
            user_id=current_user.id,
            view=view,
            anchor_date=anchor_date,
            category_id=category_id,
        )
    )
