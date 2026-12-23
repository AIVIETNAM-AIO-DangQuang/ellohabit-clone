from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Response

from app.core.config import Settings, get_settings
from app.core.security import clear_auth_cookies
from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import MessageData, UserPreferenceData, UserProfileData
from app.modules.settings.schemas import (
    ChangePasswordRequest,
    DeleteAccountRequest,
    UpdatePreferencesRequest,
    UpdateProfileRequest,
)
from app.modules.settings.service import ProfileService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(
    prefix="/settings",
    tags=["Settings"],
    dependencies=[Depends(verify_csrf_origin)],
)


@router.get("/profile", response_model=SuccessEnvelope[UserProfileData])
async def get_my_profile(
    current_user: User = Depends(get_current_user),  # noqa: B008
) -> SuccessEnvelope[UserProfileData]:
    return ok(UserProfileData.model_validate(current_user))


@router.get("/profile/{user_id}", response_model=SuccessEnvelope[UserProfileData])
async def get_profile_by_id(
    user_id: uuid.UUID,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[UserProfileData]:
    return ok(
        await ProfileService(uow).get_profile(
            current_user_id=current_user.id,
            target_user_id=user_id,
        )
    )


@router.patch("/profile", response_model=SuccessEnvelope[UserProfileData])
async def update_my_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[UserProfileData]:
    return ok(await ProfileService(uow).update_profile(user_id=current_user.id, payload=payload))


@router.get("/preferences", response_model=SuccessEnvelope[UserPreferenceData])
async def get_preferences(
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[UserPreferenceData]:
    return ok(await ProfileService(uow).get_preferences(user_id=current_user.id))


@router.patch("/preferences", response_model=SuccessEnvelope[UserPreferenceData])
async def update_preferences(
    payload: UpdatePreferencesRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[UserPreferenceData]:
    return ok(
        await ProfileService(uow).update_preferences(user_id=current_user.id, payload=payload)
    )


@router.post("/password", response_model=SuccessEnvelope[MessageData])
async def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await ProfileService(uow).change_password(user_id=current_user.id, payload=payload)
    return ok(MessageData(message="Đã đổi mật khẩu thành công."))


@router.delete("/account", response_model=SuccessEnvelope[MessageData])
async def delete_account(
    payload: DeleteAccountRequest,
    response: Response,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    await ProfileService(uow).delete_account(user_id=current_user.id, payload=payload)
    clear_auth_cookies(response, settings=settings)
    return ok(MessageData(message="Đã xóa tài khoản vĩnh viễn."))
