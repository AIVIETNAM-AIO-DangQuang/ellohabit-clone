from __future__ import annotations

import time
from datetime import date, timedelta

import pytest
from httpx import AsyncClient

from tests.factories import unique_email


@pytest.mark.asyncio
async def test_e2e_eight_core_user_journeys_end_to_end(client: AsyncClient) -> None:
    """End-to-end verification of all 8 core user journeys in one cohesive flow."""
    email = unique_email("e2e")
    password = "QaJourneyPass123"
    today = date.today()
    tomorrow = today + timedelta(days=1)

    # 1. Register & Login (verify BUG-001 fix: hh_access_token Path=/, HttpOnly)
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "QA Tester",
            "email": email,
            "password": password,
            "timezone": "Asia/Ho_Chi_Minh",
        },
    )
    assert reg.status_code == 201
    cookies_hdr = " | ".join(reg.headers.get_list("set-cookie"))
    assert "hh_access_token=" in cookies_hdr
    assert "Path=/" in cookies_hdr
    assert "HttpOnly" in cookies_hdr

    client.cookies.clear()
    login = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert login.status_code == 200

    # 2. Create a binary habit & a numeric habit
    h_bin = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Thiền chánh niệm",
                "tracking_type": "binary",
                "color": "lavender",
                "start_date": today.isoformat(),
            },
        )
    ).json()["data"]
    h_num = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Uống nước",
                "tracking_type": "count",
                "target_value": 5,
                "unit": "ly",
                "increment_step": 2,
                "color": "sky",
                "start_date": today.isoformat(),
            },
        )
    ).json()["data"]

    # 3. Complete binary habit & log multiple numeric entries to reach target (2 + 3 = 5/5)
    e_bin = await client.post(
        f"/api/v1/habits/{h_bin['id']}/entries",
        json={"entry_date": today.isoformat(), "status": "logged"},
    )
    assert e_bin.status_code == 201
    assert e_bin.json()["data"]["current_streak"] == 1

    await client.post(
        f"/api/v1/habits/{h_num['id']}/entries",
        json={"entry_date": today.isoformat(), "amount": 2},
    )
    e_num2 = await client.post(
        f"/api/v1/habits/{h_num['id']}/entries",
        json={"entry_date": today.isoformat(), "amount": 3},
    )
    assert e_num2.status_code == 201
    assert e_num2.json()["data"]["today_progress"]["is_completed"] is True

    # 4. View Streak Statistics
    stats = (await client.get(f"/api/v1/analytics/habits/{h_bin['id']}?timeframe=month")).json()[
        "data"
    ]
    assert stats["current_streak"] == 1
    assert stats["longest_streak"] == 1
    assert stats["completion_rate"] == 100.0

    # 5. Create a multi-day task (today..tomorrow) & a weekly recurring task
    t_span = (
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Hội thảo 2 ngày",
                "due_date": today.isoformat(),
                "end_date": tomorrow.isoformat(),
                "priority": "high",
            },
        )
    ).json()["data"]
    t_rec = (
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Báo cáo tuần",
                "due_date": today.isoformat(),
                "due_time": "10:00:00",
                "end_time": "11:00:00",
                "recurrence": {"recurrence_type": "weekly", "interval_value": 1},
            },
        )
    ).json()["data"]

    # Verify BUG-004 fix: multi-day task appears on Dashboard on tomorrow as well!
    dash_tomorrow = (await client.get(f"/api/v1/dashboard?date={tomorrow.isoformat()}")).json()[
        "data"
    ]
    assert any(t["id"] == t_span["id"] for t in dash_tomorrow["tasks"])

    # 6. Complete recurring task -> preserves completed history & creates next week's task
    comp = (await client.post(f"/api/v1/tasks/{t_rec['id']}/complete")).json()["data"]
    assert comp["task"]["status"] == "completed"
    assert comp["next_task"] is not None
    assert comp["next_task"]["due_date"] == (today + timedelta(days=7)).isoformat()

    # 7. View Calendar (day, week, month)
    cal_week = (
        await client.get(f"/api/v1/calendar?view=week&anchor_date={today.isoformat()}")
    ).json()["data"]
    assert any(
        e["title"] == "Thiền chánh niệm" and e["is_completed"] for e in cal_week["all_day_items"]
    )
    assert any(e["title"] == "Báo cáo tuần" and e["is_completed"] for e in cal_week["timed_blocks"])

    # 8. Create a rich-text Journal entry linked to habit
    journal = (
        await client.post(
            "/api/v1/journal",
            json={
                "title": "Tổng kết ngày QA",
                "content_html": "<p><strong>Hoàn thành xuất sắc</strong> mọi mục tiêu!</p>",
                "habit_ids": [h_bin["id"]],
                "is_bookmarked": True,
            },
        )
    ).json()["data"]
    assert journal["is_bookmarked"] is True
    assert journal["habits"][0]["habit_name"] == "Thiền chánh niệm"


@pytest.mark.asyncio
async def test_security_csrf_headers_unauthenticated_and_sqli_resistance(
    client: AsyncClient,
) -> None:
    # Unauthenticated access to all core endpoints -> 401
    protected_gets = [
        "/api/v1/auth/me",
        "/api/v1/dashboard",
        "/api/v1/habits",
        "/api/v1/tasks",
        "/api/v1/calendar",
        "/api/v1/goals",
        "/api/v1/journal",
        "/api/v1/timer/sessions",
        "/api/v1/quit-trackers",
        "/api/v1/notifications",
        "/api/v1/settings/preferences",
    ]
    for path in protected_gets:
        res = await client.get(path)
        assert res.status_code == 401, f"{path} returned {res.status_code}"
        assert res.headers.get("x-content-type-options") == "nosniff"
        assert res.headers.get("x-frame-options") == "DENY"
        assert res.headers.get("x-request-id")

    # Register valid user
    await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Sec User",
            "email": unique_email("sec"),
            "password": "SecPassword123",
        },
    )

    # CSRF Origin attack blocked -> 403
    csrf_origin = await client.post(
        "/api/v1/habits",
        headers={"Origin": "https://evil-attacker.example"},
        json={"name": "CSRF Attempt"},
    )
    assert csrf_origin.status_code == 403
    assert csrf_origin.json()["error"]["code"] == "CSRF_VALIDATION_FAILED"

    # CSRF Referer fallback attack blocked -> 403 (BUG-008 fix)
    csrf_ref = await client.post(
        "/api/v1/habits",
        headers={"Referer": "https://evil-attacker.example/phish"},
        json={"name": "CSRF Referer Attempt"},
    )
    assert csrf_ref.status_code == 403
    assert csrf_ref.json()["error"]["code"] == "CSRF_VALIDATION_FAILED"

    # SQL injection payload in search query is safely parameterized (no 500, no data leak)
    sqli = await client.get("/api/v1/tasks?search=' OR 1=1 --")
    assert sqli.status_code == 200
    assert sqli.json()["data"] == []


@pytest.mark.asyncio
async def test_performance_dashboard_calendar_reports_latency_under_load(
    client: AsyncClient,
) -> None:
    """Seed realistic multi-habit & multi-task load and verify fast response latency."""
    await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": "Perf User",
            "email": unique_email("perf"),
            "password": "PerfPassword123",
        },
    )
    today = date.today()
    start = today - timedelta(days=14)

    # Seed 10 habits x 5 entries each = 50 entries + 15 tasks
    for idx in range(10):
        h = (
            await client.post(
                "/api/v1/habits",
                json={
                    "name": f"Thói quen {idx}",
                    "tracking_type": "count" if idx % 2 == 0 else "binary",
                    "target_value": 5 if idx % 2 == 0 else 1,
                    "start_date": start.isoformat(),
                },
            )
        ).json()["data"]
        for d_off in range(5):
            await client.post(
                f"/api/v1/habits/{h['id']}/entries",
                json={"entry_date": (today - timedelta(days=d_off)).isoformat(), "amount": 1},
            )

    for idx in range(15):
        await client.post(
            "/api/v1/tasks",
            json={
                "title": f"Công việc tải {idx}",
                "due_date": (today + timedelta(days=idx % 7)).isoformat(),
                "priority": "medium",
            },
        )

    for label, url in (
        ("dashboard", f"/api/v1/dashboard?date={today.isoformat()}"),
        ("calendar_month", f"/api/v1/calendar?view=month&anchor_date={today.isoformat()}"),
        (
            "analytics_reports",
            f"/api/v1/analytics/reports?view=month&anchor_date={today.isoformat()}",
        ),
    ):
        t0 = time.perf_counter()
        res = await client.get(url)
        elapsed_ms = (time.perf_counter() - t0) * 1000
        assert res.status_code == 200, f"{label} failed"
        assert elapsed_ms < 1000, f"{label} took {elapsed_ms:.1f}ms (> 1000ms budget)"
