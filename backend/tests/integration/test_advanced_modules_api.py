from __future__ import annotations

from datetime import UTC, datetime, timedelta

import pytest
from httpx import AsyncClient

from tests.factories import unique_email


async def _register(
    client: AsyncClient,
    *,
    display_name: str = "Advanced User",
    password: str = "StrongPass123",
) -> str:
    email = unique_email("adv")
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": display_name,
            "email": email,
            "password": password,
            "timezone": "Asia/Ho_Chi_Minh",
        },
    )
    assert res.status_code == 201, res.text
    return email


@pytest.mark.asyncio
async def test_goals_daily_weekly_monthly_yearly_and_real_habit_progress(
    client: AsyncClient,
) -> None:
    await _register(client)

    habit = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Chạy bộ",
                "tracking_type": "count",
                "target_value": 5,
                "unit": "km",
                "goal_period": "daily",
            },
        )
    ).json()["data"]
    await client.post(f"/api/v1/habits/{habit['id']}/entries", json={"amount": 12})

    # Monthly goal linked to habit (target 20 km -> 12/20 = 0.6)
    g_month = (
        await client.post(
            "/api/v1/goals",
            json={
                "title": "Chạy 20km tháng này",
                "habit_id": habit["id"],
                "period": "monthly",
                "target_value": 20,
                "unit": "km",
            },
        )
    ).json()["data"]
    assert g_month["current_value"] == 12.0
    assert g_month["remaining_value"] == 8.0
    assert g_month["status"] == "in_progress"

    # Yearly standalone goal (reduce direction)
    g_year = (
        await client.post(
            "/api/v1/goals",
            json={
                "title": "Giới hạn mua đồ công nghệ",
                "period": "yearly",
                "direction": "reduce",
                "target_value": 5,
                "current_value": 6,
                "unit": "món",
            },
        )
    ).json()["data"]
    assert g_year["status"] == "exceeded"

    # Filter by period=monthly
    filtered = (await client.get("/api/v1/goals?period=monthly")).json()["data"]
    assert len(filtered) == 1
    assert filtered[0]["id"] == g_month["id"]

    # Update & delete standalone goal
    upd = await client.patch(f"/api/v1/goals/{g_year['id']}", json={"current_value": 3})
    assert upd.status_code == 200
    assert upd.json()["data"]["status"] == "in_progress"
    assert (await client.delete(f"/api/v1/goals/{g_year['id']}")).status_code == 200


@pytest.mark.asyncio
async def test_journal_rich_text_xss_filter_bookmark_and_habit_snapshot(
    client: AsyncClient,
) -> None:
    await _register(client)

    habit = (
        await client.post("/api/v1/habits", json={"name": "Thiền định", "color": "mint"})
    ).json()["data"]
    label = (
        await client.post("/api/v1/journal/labels", json={"name": "Biết ơn", "color": "sky"})
    ).json()["data"]

    # Create journal entry with malicious script -> sanitized cleanly
    create_res = await client.post(
        "/api/v1/journal",
        json={
            "title": "Ngày tuyệt vời",
            "content_html": "<p>Hôm nay tập trung tốt!</p><script>alert(1)</script>",
            "is_bookmarked": False,
            "habit_ids": [habit["id"]],
            "label_ids": [label["id"]],
        },
    )
    assert create_res.status_code == 201, create_res.text
    entry = create_res.json()["data"]
    assert "<script>" not in entry["content_html"]
    assert entry["content_plain"] == "Hôm nay tập trung tốt!"
    assert entry["habits"][0]["habit_name"] == "Thiền định"

    # Toggle bookmark & filter
    bm = await client.post(f"/api/v1/journal/{entry['id']}/bookmark")
    assert bm.status_code == 200
    assert bm.json()["data"]["is_bookmarked"] is True

    by_filter = (
        await client.get(f"/api/v1/journal?bookmarked=true&habit_id={habit['id']}&q=tập trung")
    ).json()["data"]
    assert len(by_filter) == 1

    # Delete linked habit -> journal entry preserved with habit_name snapshot!
    await client.delete(f"/api/v1/habits/{habit['id']}")
    after_del = (await client.get(f"/api/v1/journal/{entry['id']}")).json()["data"]
    assert after_del["habits"][0]["habit_id"] is None
    assert after_del["habits"][0]["habit_name"] == "Thiền định"


@pytest.mark.asyncio
async def test_timer_stopwatch_countdown_and_atomic_habit_logging(client: AsyncClient) -> None:
    await _register(client)

    habit = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Học tiếng Anh",
                "tracking_type": "count",
                "target_value": 30,
                "unit": "phút",
            },
        )
    ).json()["data"]

    # Reject elapsed_sec < 1 -> 422
    bad = await client.post(
        "/api/v1/timer/sessions",
        json={"mode": "stopwatch", "elapsed_sec": 0},
    )
    assert bad.status_code == 422

    # Save 15-minute (900s) countdown linked to habit -> logs 15.0 phút to HabitEntry atomically!
    s_res = await client.post(
        "/api/v1/timer/sessions",
        headers={"Idempotency-Key": "timer-idem-1"},
        json={
            "mode": "countdown",
            "target_duration_sec": 900,
            "elapsed_sec": 900,
            "focus_habit_id": habit["id"],
            "log_to_habit": True,
            "note": "Nghe podcast",
        },
    )
    assert s_res.status_code == 201, s_res.text
    sess = s_res.json()["data"]
    assert sess["logged_amount"] == 15.0
    assert sess["habit_entry_id"] is not None

    # Verify habit progress reflects 15/30 phút
    h_after = (await client.get(f"/api/v1/habits/{habit['id']}")).json()["data"]
    assert h_after["today_progress"]["total_amount"] == 15.0


@pytest.mark.asyncio
async def test_quit_tracker_milestones_relapse_history_and_validation(client: AsyncClient) -> None:
    await _register(client)

    # Future start blocked -> 422
    future = (datetime.now(UTC) + timedelta(days=1)).isoformat()
    bad = await client.post(
        "/api/v1/quit-trackers",
        json={"name": "Bỏ nước ngọt", "quit_start_at": future},
    )
    assert bad.status_code == 422

    # Create started 10 days ago
    ten_days_ago = (datetime.now(UTC) - timedelta(days=10)).isoformat()
    qt = (
        await client.post(
            "/api/v1/quit-trackers",
            json={"name": "Bỏ thuốc lá", "reason": "Sức khỏe", "quit_start_at": ten_days_ago},
        )
    ).json()["data"]
    assert qt["achieved_milestones_count"] >= 3
    assert len(qt["milestones"]) == 14

    # Log relapse -> resets elapsed_sec ~ 0, preserves longest_streak_sec & relapse history
    rel = await client.post(
        f"/api/v1/quit-trackers/{qt['id']}/relapses",
        json={"note": "Căng thẳng công việc"},
    )
    assert rel.status_code == 200
    rel_data = rel.json()["data"]
    assert rel_data["elapsed_sec"] < 60
    assert rel_data["longest_streak_sec"] >= 9 * 86400
    assert len(rel_data["relapses"]) == 1
    assert rel_data["relapses"][0]["note"] == "Căng thẳng công việc"


@pytest.mark.asyncio
async def test_settings_preferences_timezone_password_and_notifications(
    client: AsyncClient,
) -> None:
    email = await _register(client, password="OldPassword123")

    # Invalid IANA timezone -> 422
    bad_tz = await client.patch("/api/v1/settings/preferences", json={"timezone": "Mars/Olympus"})
    assert bad_tz.status_code == 422

    # Valid preferences update
    upd = await client.patch(
        "/api/v1/settings/preferences",
        json={
            "theme": "dark",
            "week_starts_on": "sunday",
            "timezone": "America/New_York",
            "default_timer_mode": "stopwatch",
            "notifications_enabled": False,
        },
    )
    assert upd.status_code == 200
    prefs = upd.json()["data"]
    assert prefs["theme"] == "dark"
    assert prefs["week_starts_on"] == "sunday"
    assert prefs["timezone"] == "America/New_York"
    assert prefs["notifications_enabled"] is False

    # Notifications endpoint works
    notifs = await client.get("/api/v1/notifications")
    assert notifs.status_code == 200
    assert notifs.json()["data"]["unread_count"] == 0

    # Wrong current password -> 401
    bad_pw = await client.post(
        "/api/v1/settings/password",
        json={"current_password": "WrongPassword1", "new_password": "NewPassword456"},
    )
    assert bad_pw.status_code == 401

    # Valid password change
    ok_pw = await client.post(
        "/api/v1/settings/password",
        json={"current_password": "OldPassword123", "new_password": "NewPassword456"},
    )
    assert ok_pw.status_code == 200

    # Login with new password succeeds
    client.cookies.clear()
    login_res = await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "NewPassword456"},
    )
    assert login_res.status_code == 200


@pytest.mark.asyncio
async def test_cross_user_isolation_across_all_advanced_modules(client: AsyncClient) -> None:
    await _register(client, display_name="Owner A")
    goal_a = (
        await client.post("/api/v1/goals", json={"title": "Secret Goal", "target_value": 10})
    ).json()["data"]["id"]
    journal_a = (
        await client.post("/api/v1/journal", json={"content_html": "<p>Secret Diary</p>"})
    ).json()["data"]["id"]
    timer_a = (
        await client.post("/api/v1/timer/sessions", json={"mode": "stopwatch", "elapsed_sec": 60})
    ).json()["data"]["id"]
    quit_a = (await client.post("/api/v1/quit-trackers", json={"name": "Secret Quit"})).json()[
        "data"
    ]["id"]

    # Switch to User B
    client.cookies.clear()
    await _register(client, display_name="User B")

    assert (await client.delete(f"/api/v1/goals/{goal_a}")).status_code == 404
    assert (await client.get(f"/api/v1/journal/{journal_a}")).status_code == 404
    assert (await client.delete(f"/api/v1/timer/sessions/{timer_a}")).status_code == 404
    assert (await client.get(f"/api/v1/quit-trackers/{quit_a}")).status_code == 404
