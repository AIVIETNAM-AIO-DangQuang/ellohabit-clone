from __future__ import annotations

from fastapi import APIRouter, Depends, Request, Response, status

from app.core.config import Settings, get_settings
from app.core.security import REFRESH_COOKIE_NAME, clear_auth_cookies, set_auth_cookies
from app.db.uow import UnitOfWork, get_uow
from app.modules.auth.dependencies import get_current_user, verify_csrf_origin
from app.modules.auth.models import User
from app.modules.auth.schemas import (
    AuthMeData,
    LoginRequest,
    MessageData,
    PasswordResetConfirmRequest,
    PasswordResetRequestBody,
    RegisterRequest,
)
from app.modules.auth.service import AuthService
from app.shared.envelopes import SuccessEnvelope, ok

router = APIRouter(prefix="/auth", tags=["Auth"], dependencies=[Depends(verify_csrf_origin)])


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _build_service(request: Request, uow: UnitOfWork, settings: Settings) -> AuthService:
    return AuthService(
        uow=uow,
        settings=settings,
        rate_limiter=request.app.state.rate_limiter,
    )


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    response_model=SuccessEnvelope[AuthMeData],
)
async def register(
    payload: RegisterRequest,
    request: Request,
    response: Response,
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[AuthMeData]:
    service = _build_service(request, uow, settings)
    me_data, access_token, refresh_token = await service.register(
        payload,
        client_ip=_client_ip(request),
    )
    set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=refresh_token,
        settings=settings,
    )
    return ok(me_data)


@router.post(
    "/login",
    response_model=SuccessEnvelope[AuthMeData],
)
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[AuthMeData]:
    service = _build_service(request, uow, settings)
    me_data, access_token, refresh_token = await service.login(
        payload,
        client_ip=_client_ip(request),
    )
    set_auth_cookies(
        response,
        access_token=access_token,
        refresh_token=refresh_token,
        settings=settings,
    )
    return ok(me_data)


@router.post(
    "/refresh",
    response_model=SuccessEnvelope[MessageData],
)
async def refresh(
    request: Request,
    response: Response,
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    service = _build_service(request, uow, settings)
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME)
    new_access, new_refresh = await service.refresh_session(raw_refresh)
    set_auth_cookies(
        response,
        access_token=new_access,
        refresh_token=new_refresh,
        settings=settings,
    )
    return ok(MessageData(message="Đã làm mới phiên đăng nhập."))


@router.post(
    "/logout",
    response_model=SuccessEnvelope[MessageData],
)
async def logout(
    request: Request,
    response: Response,
    _current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    service = _build_service(request, uow, settings)
    await service.logout(request.cookies.get(REFRESH_COOKIE_NAME))
    clear_auth_cookies(response, settings=settings)
    return ok(MessageData(message="Đăng xuất thành công."))


@router.get(
    "/me",
    response_model=SuccessEnvelope[AuthMeData],
)
async def me(
    request: Request,
    current_user: User = Depends(get_current_user),  # noqa: B008
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[AuthMeData]:
    service = _build_service(request, uow, settings)
    return ok(await service.get_me(current_user))


@router.post(
    "/password-reset/request",
    response_model=SuccessEnvelope[MessageData],
)
async def request_password_reset(
    payload: PasswordResetRequestBody,
    request: Request,
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    service = _build_service(request, uow, settings)
    await service.request_password_reset(payload.email, client_ip=_client_ip(request))
    # Neutral response preventing email existence disclosure (BR-01.4)
    return ok(
        MessageData(
            message=(
                "Nếu địa chỉ email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi."
            )
        )
    )


@router.post(
    "/password-reset/confirm",
    response_model=SuccessEnvelope[MessageData],
)
async def confirm_password_reset(
    payload: PasswordResetConfirmRequest,
    request: Request,
    uow: UnitOfWork = Depends(get_uow),  # noqa: B008
    settings: Settings = Depends(get_settings),  # noqa: B008
) -> SuccessEnvelope[MessageData]:
    service = _build_service(request, uow, settings)
    await service.confirm_password_reset(payload)
    return ok(MessageData(message="Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại."))
