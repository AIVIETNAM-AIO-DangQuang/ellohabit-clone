from __future__ import annotations

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.rate_limit import InMemoryRateLimiter
from app.core.security import ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME
from app.db.uow import UnitOfWork
from app.modules.auth.service import AuthService
from tests.factories import unique_email


async def _register_user(
    client: AsyncClient,
    *,
    email: str | None = None,
    password: str = "HabitPass123",
    display_name: str = "Minh Nguyen",
    timezone: str = "Asia/Ho_Chi_Minh",
) -> tuple[str, dict[str, object]]:
    target_email = email or unique_email("auth")
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": display_name,
            "email": target_email,
            "password": password,
            "timezone": timezone,
        },
    )
    assert response.status_code == 201, response.text
    return target_email, response.json()


@pytest.mark.asyncio
async def test_valid_registration_sets_httponly_cookies_and_creates_preferences(
    client: AsyncClient,
) -> None:
    email = unique_email("reg")
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "  Lan Tran  ",
            "email": f"  {email.upper()}  ",
            "password": "StrongPassword1",
            "timezone": "Asia/Ho_Chi_Minh",
        },
    )
    assert res.status_code == 201
    body = res.json()["data"]
    assert body["user"]["email"] == email
    assert body["user"]["display_name"] == "Lan Tran"
    assert body["preferences"]["theme"] == "system"
    assert body["preferences"]["timezone"] == "Asia/Ho_Chi_Minh"
    assert "password_hash" not in body["user"]

    set_cookie_headers = res.headers.get_list("set-cookie")
    joined = " | ".join(set_cookie_headers)
    assert ACCESS_COOKIE_NAME in joined
    assert REFRESH_COOKIE_NAME in joined
    assert "HttpOnly" in joined


@pytest.mark.asyncio
async def test_duplicate_email_registration_is_rejected_case_insensitively(
    client: AsyncClient,
) -> None:
    email, _ = await _register_user(client)
    client.cookies.clear()

    dup = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Duplicate User",
            "email": email.upper(),
            "password": "AnotherPassword9",
        },
    )
    assert dup.status_code == 409
    assert dup.json()["error"]["code"] == "EMAIL_ALREADY_EXISTS"


@pytest.mark.asyncio
async def test_registration_rejects_invalid_password_and_email(client: AsyncClient) -> None:
    bad_pw = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Test User",
            "email": unique_email("weakpw"),
            "password": "onlyletters",
        },
    )
    assert bad_pw.status_code == 422
    assert bad_pw.json()["error"]["code"] == "VALIDATION_ERROR"

    short_pw = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Test User",
            "email": unique_email("shortpw"),
            "password": "a1",
        },
    )
    assert short_pw.status_code == 422

    bad_email = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Test User",
            "email": "not-an-email",
            "password": "ValidPassword1",
        },
    )
    assert bad_email.status_code == 422


@pytest.mark.asyncio
async def test_login_success_and_invalid_credentials(client: AsyncClient) -> None:
    email, _ = await _register_user(client, password="MyPassword42")
    client.cookies.clear()

    bad = await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "WrongPassword42"},
    )
    assert bad.status_code == 401
    assert bad.json()["error"]["code"] == "INVALID_CREDENTIALS"

    unknown = await client.post(
        "/api/v1/auth/login",
        json={"email": unique_email("missing"), "password": "WrongPassword42"},
    )
    assert unknown.status_code == 401
    assert unknown.json()["error"]["message"] == bad.json()["error"]["message"]

    good = await client.post(
        "/api/v1/auth/login",
        json={"email": email.upper(), "password": "MyPassword42"},
    )
    assert good.status_code == 200
    assert good.json()["data"]["user"]["email"] == email

    me_res = await client.get("/api/v1/auth/me")
    assert me_res.status_code == 200
    assert me_res.json()["data"]["user"]["email"] == email


@pytest.mark.asyncio
async def test_unauthorized_access_is_blocked_on_protected_endpoints(
    client: AsyncClient,
) -> None:
    client.cookies.clear()
    res_me = await client.get("/api/v1/auth/me")
    assert res_me.status_code == 401
    assert res_me.json()["error"]["code"] == "UNAUTHENTICATED"

    res_profile = await client.get("/api/v1/settings/profile")
    assert res_profile.status_code == 401

    res_patch = await client.patch("/api/v1/settings/profile", json={"display_name": "Hacker"})
    assert res_patch.status_code == 401


@pytest.mark.asyncio
async def test_logout_clears_cookies_and_revokes_refresh_token(client: AsyncClient) -> None:
    await _register_user(client)
    old_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert old_refresh is not None

    out = await client.post("/api/v1/auth/logout")
    assert out.status_code == 200

    # Protected route is now blocked
    after_me = await client.get("/api/v1/auth/me")
    assert after_me.status_code == 401

    # Replaying revoked refresh token fails
    client.cookies.set(REFRESH_COOKIE_NAME, old_refresh)
    ref = await client.post("/api/v1/auth/refresh")
    assert ref.status_code == 401
    assert ref.json()["error"]["code"] == "SESSION_EXPIRED"


@pytest.mark.asyncio
async def test_refresh_rotation_and_reuse_detection_revokes_family(client: AsyncClient) -> None:
    await _register_user(client)
    first_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert first_refresh is not None

    # Legitimate refresh rotates token
    r1 = await client.post("/api/v1/auth/refresh")
    assert r1.status_code == 200
    second_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert second_refresh is not None
    assert second_refresh != first_refresh

    # Simulate stolen first_refresh being replayed -> must fail and revoke entire family
    client.cookies.set(REFRESH_COOKIE_NAME, first_refresh)
    replayed = await client.post("/api/v1/auth/refresh")
    assert replayed.status_code == 401

    # Now even the second_refresh in the same family must be revoked!
    client.cookies.set(REFRESH_COOKIE_NAME, second_refresh)
    after_family_revoked = await client.post("/api/v1/auth/refresh")
    assert after_family_revoked.status_code == 401


@pytest.mark.asyncio
async def test_user_data_isolation_and_profile_update(client: AsyncClient) -> None:
    _, body_a = await _register_user(client, display_name="User A")
    user_a_id = body_a["data"]["user"]["id"]

    # Register User B (client cookies now belong to User B)
    client.cookies.clear()
    _, body_b = await _register_user(client, display_name="User B")
    user_b_id = body_b["data"]["user"]["id"]
    assert user_a_id != user_b_id

    # User B can read own profile by ID, but CANNOT read User A's profile ID (404 anti-IDOR)
    own = await client.get(f"/api/v1/settings/profile/{user_b_id}")
    assert own.status_code == 200
    assert own.json()["data"]["display_name"] == "User B"

    cross_tenant = await client.get(f"/api/v1/settings/profile/{user_a_id}")
    assert cross_tenant.status_code == 404
    assert cross_tenant.json()["error"]["code"] == "RESOURCE_NOT_FOUND"

    # User B updates profile -> only updates User B, invalid avatar scheme rejected
    bad_avatar = await client.patch(
        "/api/v1/settings/profile",
        json={"avatar_url": "javascript:alert(1)"},
    )
    assert bad_avatar.status_code == 422

    updated = await client.patch(
        "/api/v1/settings/profile",
        json={"display_name": "User B Updated", "avatar_url": "https://example.com/b.png"},
    )
    assert updated.status_code == 200
    assert updated.json()["data"]["id"] == user_b_id
    assert updated.json()["data"]["display_name"] == "User B Updated"
    assert updated.json()["data"]["avatar_url"] == "https://example.com/b.png"


@pytest.mark.asyncio
async def test_csrf_origin_validation_blocks_foreign_origin(client: AsyncClient) -> None:
    res = await client.post(
        "/api/v1/auth/login",
        headers={"Origin": "https://evil-attacker.example"},
        json={"email": "a@b.com", "password": "Password1"},
    )
    assert res.status_code == 403
    assert res.json()["error"]["code"] == "CSRF_VALIDATION_FAILED"


@pytest.mark.asyncio
async def test_password_reset_flow_updates_password_and_revokes_existing_sessions(
    client: AsyncClient,
    db_session: AsyncSession,
    test_settings: Settings,
) -> None:
    email, _ = await _register_user(client, password="OldPassword1")
    active_refresh = client.cookies.get(REFRESH_COOKIE_NAME)
    assert active_refresh is not None

    # Public endpoint returns neutral 200 for both existing & nonexistent emails
    res_unknown = await client.post(
        "/api/v1/auth/password-reset/request",
        json={"email": unique_email("ghost")},
    )
    assert res_unknown.status_code == 200

    # Request reset token via service to retrieve raw token in test without mail server
    service = AuthService(
        uow=UnitOfWork(db_session),
        settings=test_settings,
        rate_limiter=InMemoryRateLimiter(),
    )
    raw_token = await service.request_password_reset(email, client_ip="127.0.0.1")
    assert raw_token is not None

    # Confirm reset with new password
    confirm = await client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_token, "new_password": "NewPassword99"},
    )
    assert confirm.status_code == 200

    # Reusing same reset token must fail
    confirm_again = await client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_token, "new_password": "AnotherPass99"},
    )
    assert confirm_again.status_code == 400

    # Old refresh session must be revoked (BR-01.3)
    client.cookies.set(REFRESH_COOKIE_NAME, active_refresh)
    old_ref_attempt = await client.post("/api/v1/auth/refresh")
    assert old_ref_attempt.status_code == 401

    # Old password fails, new password succeeds
    client.cookies.clear()
    old_login = await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "OldPassword1"},
    )
    assert old_login.status_code == 401

    new_login = await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "NewPassword99"},
    )
    assert new_login.status_code == 200
