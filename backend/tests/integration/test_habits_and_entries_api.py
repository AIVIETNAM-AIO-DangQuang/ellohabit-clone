from __future__ import annotations

from datetime import UTC, date, datetime, timedelta
from unittest.mock import patch

import pytest
from httpx import AsyncClient

from tests.factories import unique_email


async def _register_and_login(
    client: AsyncClient,
    *,
    timezone: str = "UTC",
    display_name: str = "Habit Tester",
) -> str:
    email = unique_email("habit")
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": display_name,
            "email": email,
            "password": "HabitPassword123",
            "timezone": timezone,
        },
    )
    assert res.status_code == 201, res.text
    return email


@pytest.mark.asyncio
async def test_categories_seed_and_crud_preserves_habits_on_delete(client: AsyncClient) -> None:
    await _register_and_login(client)

    # First GET seeds default system categories
    list_res = await client.get("/api/v1/habit-categories")
    assert list_res.status_code == 200
    cats = list_res.json()["data"]
    assert len(cats) >= 5
    assert any(c["name"] == "Sức khỏe" and c["is_system"] is True for c in cats)

    # Create custom category
    create_res = await client.post(
        "/api/v1/habit-categories",
        json={"name": "Thể chất", "icon": "dumbbell", "color": "mint"},
    )
    assert create_res.status_code == 201
    cat_id = create_res.json()["data"]["id"]

    # Duplicate name (case-insensitive) -> 409
    dup_res = await client.post(
        "/api/v1/habit-categories",
        json={"name": "thể chất", "icon": "dumbbell", "color": "mint"},
    )
    assert dup_res.status_code == 409

    # Update category
    upd_res = await client.patch(
        f"/api/v1/habit-categories/{cat_id}",
        json={"name": "Vận động", "color": "coral"},
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["data"]["name"] == "Vận động"

    # Attach habit to category
    habit_res = await client.post(
        "/api/v1/habits",
        json={"name": "Chạy bộ", "category_id": cat_id, "icon": "footprints", "color": "coral"},
    )
    assert habit_res.status_code == 201
    habit_id = habit_res.json()["data"]["id"]
    assert habit_res.json()["data"]["category_id"] == cat_id

    # Delete category -> habit remains with category_id = None
    del_res = await client.delete(f"/api/v1/habit-categories/{cat_id}")
    assert del_res.status_code == 200

    habit_after = await client.get(f"/api/v1/habits/{habit_id}")
    assert habit_after.status_code == 200
    assert habit_after.json()["data"]["category_id"] is None


@pytest.mark.asyncio
async def test_habit_crud_schedules_and_reminders(client: AsyncClient) -> None:
    await _register_and_login(client)

    today = date.today()
    create_res = await client.post(
        "/api/v1/habits",
        json={
            "name": "Đọc sách",
            "description": "Đọc ít nhất 20 trang mỗi ngày",
            "icon": "book-open",
            "color": "lavender",
            "tracking_type": "count",
            "goal_direction": "positive",
            "target_value": 20,
            "unit": "trang",
            "increment_step": 5,
            "goal_period": "daily",
            "frequency_type": "specific_weekdays",
            "schedule_weekdays": [4, 0, 2, 0],  # Unsorted + duplicate -> normalized [0, 2, 4]
            "start_date": (today - timedelta(days=7)).isoformat(),
            "reminders": [
                {"reminder_time": "21:00:00", "weekdays": [0, 2, 4], "enabled": True},
            ],
        },
    )
    assert create_res.status_code == 201, create_res.text
    habit = create_res.json()["data"]
    habit_id = habit["id"]
    assert habit["schedule_weekdays"] == [0, 2, 4]
    assert len(habit["reminders"]) == 1
    rem_id = habit["reminders"][0]["id"]

    # Add second reminder
    add_rem = await client.post(
        f"/api/v1/habits/{habit_id}/reminders",
        json={"reminder_time": "08:30:00", "weekdays": [0, 1, 2, 3, 4], "enabled": True},
    )
    assert add_rem.status_code == 201

    # Duplicate reminder slot -> 409
    dup_rem = await client.post(
        f"/api/v1/habits/{habit_id}/reminders",
        json={"reminder_time": "08:30:00", "weekdays": [4, 3, 2, 1, 0], "enabled": True},
    )
    assert dup_rem.status_code == 409

    # Update & delete reminder
    patch_rem = await client.patch(
        f"/api/v1/habits/{habit_id}/reminders/{rem_id}",
        json={"enabled": False},
    )
    assert patch_rem.status_code == 200
    assert patch_rem.json()["data"]["enabled"] is False

    del_rem = await client.delete(f"/api/v1/habits/{habit_id}/reminders/{rem_id}")
    assert del_rem.status_code == 200

    # Update habit to custom_interval (every 3 days)
    upd_res = await client.patch(
        f"/api/v1/habits/{habit_id}",
        json={
            "name": "Đọc sách chuyên sâu",
            "target_value": 30,
            "frequency_type": "custom_interval",
            "custom_interval_days": 3,
        },
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["data"]["name"] == "Đọc sách chuyên sâu"
    assert upd_res.json()["data"]["target_value"] == 30.0
    assert upd_res.json()["data"]["custom_interval_days"] == 3

    # Delete habit
    del_habit = await client.delete(f"/api/v1/habits/{habit_id}")
    assert del_habit.status_code == 200
    assert (await client.get(f"/api/v1/habits/{habit_id}")).status_code == 404


@pytest.mark.asyncio
async def test_binary_duplicate_completion_idempotency_and_skip_exclusivity(
    client: AsyncClient,
) -> None:
    await _register_and_login(client)
    today = date.today()

    habit_res = await client.post(
        "/api/v1/habits",
        json={
            "name": "Thiền sáng",
            "tracking_type": "binary",
            "start_date": (today - timedelta(days=5)).isoformat(),
        },
    )
    habit_id = habit_res.json()["data"]["id"]

    # 1st completion with Idempotency-Key -> 201
    key = "idem-binary-today-1"
    e1 = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        headers={"Idempotency-Key": key},
        json={"entry_date": today.isoformat(), "status": "logged"},
    )
    assert e1.status_code == 201
    e1_data = e1.json()["data"]
    assert e1_data["current_streak"] == 1
    assert e1_data["today_progress"]["is_completed"] is True

    # Re-send SAME Idempotency-Key -> returns existing entry cleanly without error
    e1_retry = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        headers={"Idempotency-Key": key},
        json={"entry_date": today.isoformat(), "status": "logged"},
    )
    assert e1_retry.status_code == 201
    assert e1_retry.json()["data"]["entry"]["id"] == e1_data["entry"]["id"]

    # 2nd completion on SAME day without same idempotency key -> 409 HABIT_ALREADY_COMPLETED_TODAY
    dup = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": today.isoformat(), "status": "logged"},
    )
    assert dup.status_code == 409
    assert dup.json()["error"]["code"] == "HABIT_ALREADY_COMPLETED_TODAY"

    # Marking skipped on same day replaces logged entry (mutual exclusion)
    skip = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": today.isoformat(), "status": "skipped"},
    )
    assert skip.status_code == 201
    assert skip.json()["data"]["today_progress"]["status"] == "skipped"
    assert skip.json()["data"]["current_streak"] == 0

    # Date before start_date -> 422
    before = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": (today - timedelta(days=10)).isoformat(), "status": "logged"},
    )
    assert before.status_code == 422
    assert before.json()["error"]["code"] == "DATE_BEFORE_START_DATE"

    # Future date -> 422
    future = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": (today + timedelta(days=1)).isoformat(), "status": "logged"},
    )
    assert future.status_code == 422
    assert future.json()["error"]["code"] == "FUTURE_DATE_NOT_ALLOWED"


@pytest.mark.asyncio
async def test_numeric_multiple_entries_historical_edit_delete_and_archive(
    client: AsyncClient,
) -> None:
    await _register_and_login(client)
    today = date.today()
    d_minus_2 = today - timedelta(days=2)
    d_minus_1 = today - timedelta(days=1)

    habit_res = await client.post(
        "/api/v1/habits",
        json={
            "name": "Uống nước",
            "tracking_type": "count",
            "target_value": 8,
            "unit": "ly",
            "increment_step": 1,
            "start_date": d_minus_2.isoformat(),
        },
    )
    habit_id = habit_res.json()["data"]["id"]

    # Day -2: completed 8/8
    await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": d_minus_2.isoformat(), "amount": 8},
    )
    # Day -1: partial 3/8 (missed goal -> breaks streak)
    e_prev = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": d_minus_1.isoformat(), "amount": 3, "note": "Buổi sáng"},
    )
    prev_entry_id = e_prev.json()["data"]["entry"]["id"]
    assert e_prev.json()["data"]["current_streak"] == 0

    # Today: multiple entries (4 + 5 = 9/8 -> over-target completed!)
    e_today_1 = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": today.isoformat(), "amount": 4},
    )
    assert e_today_1.json()["data"]["today_progress"]["status"] == "partial"
    assert e_today_1.json()["data"]["today_progress"]["total_amount"] == 4.0

    e_today_2 = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": today.isoformat(), "amount": 5},
    )
    assert e_today_2.json()["data"]["today_progress"]["is_completed"] is True
    assert e_today_2.json()["data"]["today_progress"]["total_amount"] == 9.0
    assert e_today_2.json()["data"]["current_streak"] == 1

    # Edit historical Day -1 entry from 3 -> 8 -> stitches 3-day streak!
    edit_prev = await client.patch(
        f"/api/v1/habits/{habit_id}/entries/{prev_entry_id}",
        json={"amount": 8, "note": "Cập nhật đủ 8 ly"},
    )
    assert edit_prev.status_code == 200
    assert edit_prev.json()["data"]["current_streak"] == 3
    assert edit_prev.json()["data"]["longest_streak"] == 3
    assert edit_prev.json()["data"]["completion_rate"] == 100.0

    # List paginated entries
    entries_res = await client.get(f"/api/v1/habits/{habit_id}/entries?limit=2")
    assert entries_res.status_code == 200
    assert len(entries_res.json()["data"]) == 2
    assert entries_res.json()["meta"]["pagination"]["has_more"] is True

    # Delete historical Day -1 entry -> breaks streak back to 1
    del_prev = await client.delete(f"/api/v1/habits/{habit_id}/entries/{prev_entry_id}")
    assert del_prev.status_code == 200
    assert del_prev.json()["data"]["current_streak"] == 1

    # Archive habit -> excluded from active list, appears in archived list, blocks new entries
    arch_res = await client.post(f"/api/v1/habits/{habit_id}/archive")
    assert arch_res.status_code == 200
    assert arch_res.json()["data"]["archived_at"] is not None
    assert arch_res.json()["data"]["current_streak"] == 0

    active_list = await client.get("/api/v1/habits?archived=false")
    assert all(h["id"] != habit_id for h in active_list.json()["data"])
    archived_list = await client.get("/api/v1/habits?archived=true")
    assert any(h["id"] == habit_id for h in archived_list.json()["data"])

    blocked = await client.post(
        f"/api/v1/habits/{habit_id}/entries",
        json={"entry_date": today.isoformat(), "amount": 1},
    )
    assert blocked.status_code == 422
    assert blocked.json()["error"]["code"] == "HABIT_ARCHIVED"

    # Unarchive restores to active list
    unarch = await client.post(f"/api/v1/habits/{habit_id}/unarchive")
    assert unarch.status_code == 200
    assert unarch.json()["data"]["archived_at"] is None


@pytest.mark.asyncio
async def test_weekly_goal_timezone_boundary_and_analytics_reports(client: AsyncClient) -> None:
    # User in Asia/Ho_Chi_Minh (+07:00)
    await _register_and_login(client, timezone="Asia/Ho_Chi_Minh")

    # Simulate 2026-04-12 18:00 UTC -> 2026-04-13 01:00 in Asia/Ho_Chi_Minh (Monday!)
    fixed_utc = datetime(2026, 4, 12, 18, 0, tzinfo=UTC)

    with patch("app.shared.timezone.datetime") as mock_dt:
        mock_dt.now.return_value = fixed_utc
        # Create weekly goal habit starting Monday 2026-04-06
        habit_res = await client.post(
            "/api/v1/habits",
            json={
                "name": "Chạy 20km mỗi tuần",
                "tracking_type": "count",
                "target_value": 20,
                "unit": "km",
                "increment_step": 5,
                "goal_period": "weekly",
                "frequency_type": "every_day",
                "start_date": "2026-04-06",
            },
        )
        assert habit_res.status_code == 201
        habit_id = habit_res.json()["data"]["id"]

        # Log 20km in Week 1 (Apr 6..12) and 10km on local "today" Apr 13 (UTC is still Apr 12)
        r1 = await client.post(
            f"/api/v1/habits/{habit_id}/entries",
            json={"entry_date": "2026-04-08", "amount": 12},
        )
        assert r1.status_code == 201
        r2 = await client.post(
            f"/api/v1/habits/{habit_id}/entries",
            json={"entry_date": "2026-04-11", "amount": 8},
        )
        assert r2.status_code == 201
        r3 = await client.post(
            f"/api/v1/habits/{habit_id}/entries",
            json={"entry_date": "2026-04-13", "amount": 10},
        )
        assert r3.status_code == 201
        assert r3.json()["data"]["streak_unit"] == "week"
        assert r3.json()["data"]["current_streak"] == 1

        # Analytics detail endpoint across timeframes
        for tf in ("day", "week", "month", "year", "all"):
            an = await client.get(
                f"/api/v1/analytics/habits/{habit_id}?timeframe={tf}&anchor_date=2026-04-13"
            )
            assert an.status_code == 200
            data = an.json()["data"]
            assert data["streak_unit"] == "week"
            assert data["current_streak"] == 1
            assert data["weekly_record"] == 20.0
            assert len(data["month_cells"]) == 30

        # Reports endpoint
        rep = await client.get("/api/v1/analytics/reports?view=month&anchor_date=2026-04-13")
        assert rep.status_code == 200
        rep_data = rep.json()["data"]
        assert len(rep_data["items"]) == 1
        assert rep_data["items"][0]["habit_id"] == habit_id


@pytest.mark.asyncio
async def test_cross_user_isolation_prevents_idor(client: AsyncClient) -> None:
    # User A creates category, habit, entry
    await _register_and_login(client, display_name="User A")
    cat_a = (
        await client.post(
            "/api/v1/habit-categories",
            json={"name": "Private Cat A", "icon": "lock", "color": "lavender"},
        )
    ).json()["data"]["id"]
    habit_a = (
        await client.post(
            "/api/v1/habits",
            json={"name": "Private Habit A", "category_id": cat_a},
        )
    ).json()["data"]["id"]
    entry_a = (
        await client.post(
            f"/api/v1/habits/{habit_a}/entries",
            json={"status": "logged"},
        )
    ).json()["data"]["entry"]["id"]

    # Switch to User B
    client.cookies.clear()
    await _register_and_login(client, display_name="User B")

    assert (await client.get(f"/api/v1/habits/{habit_a}")).status_code == 404
    patch_a = await client.patch(f"/api/v1/habits/{habit_a}", json={"name": "Hack"})
    assert patch_a.status_code == 404
    assert (await client.delete(f"/api/v1/habits/{habit_a}")).status_code == 404
    assert (await client.post(f"/api/v1/habits/{habit_a}/entries", json={})).status_code == 404
    assert (
        await client.patch(f"/api/v1/habits/{habit_a}/entries/{entry_a}", json={"note": "Hack"})
    ).status_code == 404
    assert (await client.delete(f"/api/v1/habits/{habit_a}/entries/{entry_a}")).status_code == 404
    assert (await client.get(f"/api/v1/analytics/habits/{habit_a}")).status_code == 404
    assert (await client.delete(f"/api/v1/habit-categories/{cat_a}")).status_code == 404
