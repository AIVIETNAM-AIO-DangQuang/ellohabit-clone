from __future__ import annotations

from datetime import date

from fastapi import APIRouter, Depends, Query

from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user
from app.modules.auth.models import User
from app.modules.calendar.domain.calendar_aggregator import CalendarView
from app.modules.calendar.schemas import CalendarData
from app.modules.calendar.service import CalendarService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(prefix="/calendar", tags=["Calendar"])


@router.get("", response_model=SuccessEnvelope[CalendarData])
async def get_calendar(
    view: CalendarView = Query(default="week"),  # noqa: B008
    anchor_date: date | None = Query(default=None),  # noqa: B008
    include_completed: bool = Query(default=True),
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[CalendarData]:
    return ok(
        await CalendarService(uow).get_calendar(
            user_id=current_user.id,
            view=view,
            anchor_date=anchor_date,
            include_completed=include_completed,
        )
    )
