from __future__ import annotations

import uuid
from datetime import date

from fastapi import APIRouter, Depends, Query

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user
from app.modules.auth.models import User
from app.modules.dashboard.schemas import DashboardData
from app.modules.dashboard.service import DashboardService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("", response_model=SuccessEnvelope[DashboardData])
async def get_dashboard(
    target_date: date | None = Query(default=None, alias="date"),  # noqa: B008
    list_id: uuid.UUID | None = Query(default=None),  # noqa: B008
    search: str | None = Query(default=None, max_length=100),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[DashboardData]:
    return ok(
        await DashboardService(uow).get_dashboard(
            user=current_user,
            target_date=target_date,
            list_id=list_id,
            search=search,
        )
    )
