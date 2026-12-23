from __future__ import annotations

from datetime import date, timedelta

import pytest
from httpx import AsyncClient

from tests.factories import unique_email


async def _register(
    client: AsyncClient,
    *,
    display_name: str = "Minh Tran",
    timezone: str = "UTC",
) -> str:
    email = unique_email("dash")
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": display_name,
            "email": email,
            "password": "DashboardPass123",
            "timezone": timezone,
        },
    )
    assert res.status_code == 201, res.text
    return email


@pytest.mark.asyncio
async def test_dashboard_empty_state_returns_zero_rates_and_seven_week_days(
    client: AsyncClient,
) -> None:
    await _register(client, display_name="An Nguyen")

    res = await client.get("/api/v1/dashboard")
    assert res.status_code == 200, res.text
    data = res.json()["data"]

    assert data["greeting_name"] == "An Nguyen"
    assert data["daily_summary"] == {
        "completed_count": 0,
        "total_count": 0,
        "completion_rate": 0.0,
        "habits_completed": 0,
        "habits_total": 0,
        "tasks_completed": 0,
        "tasks_total": 0,
    }
    assert data["streak_summary"]["best_current_streak"] == 0
    assert data["streak_summary"]["total_active_habits"] == 0
    assert len(data["weekly_progress"]) == 7
    assert data["daily_habits"] == []
    assert data["other_habits"] == []
    assert data["tasks"] == []
    assert len(data["task_lists"]) == 1
    assert data["task_lists"][0]["is_default"] is True
    assert data["upcoming_reminders"] == []
    assert data["recent_activity"] == []


@pytest.mark.asyncio
async def test_dashboard_aggregates_real_habits_tasks_streaks_reminders_and_activity(
    client: AsyncClient,
) -> None:
    await _register(client, display_name="Linh Pham")
    today = date.today()
    yesterday = today - timedelta(days=1)

    # 1. Create daily binary habit with reminder for every weekday
    h_binary = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Thiền buổi sáng",
                "tracking_type": "binary",
                "color": "lavender",
                "start_date": yesterday.isoformat(),
                "reminders": [
                    {
                        "reminder_time": "07:30:00",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "enabled": True,
                    }
                ],
            },
        )
    ).json()["data"]

    # 2. Create daily count habit (target 8 ly)
    h_count = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Uống nước",
                "tracking_type": "count",
                "target_value": 8,
                "unit": "ly",
                "increment_step": 2,
                "color": "sky",
                "start_date": yesterday.isoformat(),
            },
        )
    ).json()["data"]

    # 3. Create weekly goal habit (goes to other_habits)
    h_weekly = (
        await client.post(
            "/api/v1/habits",
            json={
                "name": "Chạy 15km mỗi tuần",
                "tracking_type": "count",
                "target_value": 15,
                "unit": "km",
                "goal_period": "weekly",
                "start_date": yesterday.isoformat(),
            },
        )
    ).json()["data"]

    # Log binary habit yesterday & today -> 2-day streak!
    await client.post(
        f"/api/v1/habits/{h_binary['id']}/entries",
        json={"entry_date": yesterday.isoformat(), "status": "logged"},
    )
    await client.post(
        f"/api/v1/habits/{h_binary['id']}/entries",
        json={"entry_date": today.isoformat(), "status": "logged"},
    )
    # Log partial count habit today (4/8 -> NOT counted as 100% completed per BR-02.1)
    await client.post(
        f"/api/v1/habits/{h_count['id']}/entries",
        json={"entry_date": today.isoformat(), "amount": 4},
    )

    # 4. Create 2 tasks: one due today (completed), one overdue from yesterday (pending)
    t_today = (
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Nộp báo cáo tuần",
                "priority": "high",
                "due_date": today.isoformat(),
                "due_time": "14:00:00",
            },
        )
    ).json()["data"]
    await client.post(f"/api/v1/tasks/{t_today['id']}/complete")

    t_overdue = (
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Gửi hóa đơn khách hàng",
                "priority": "medium",
                "due_date": yesterday.isoformat(),
            },
        )
    ).json()["data"]

    # Fetch Dashboard for today
    dash_res = await client.get(f"/api/v1/dashboard?date={today.isoformat()}")
    assert dash_res.status_code == 200, dash_res.text
    dash = dash_res.json()["data"]

    # Habits partitioned accurately
    assert len(dash["daily_habits"]) == 2
    assert len(dash["other_habits"]) == 1
    assert dash["other_habits"][0]["id"] == h_weekly["id"]

    # Tasks include today's completed task AND yesterday's overdue pending task
    task_map = {t["id"]: t for t in dash["tasks"]}
    assert t_today["id"] in task_map
    assert task_map[t_today["id"]]["status"] == "completed"
    assert t_overdue["id"] in task_map
    assert task_map[t_overdue["id"]]["is_overdue"] is True

    # Daily rate: 2 daily habits (1 done, 1 partial) + 2 tasks (1 done, 1 pending) = 2/4 = 50%
    assert dash["daily_summary"]["habits_completed"] == 1
    assert dash["daily_summary"]["habits_total"] == 2
    assert dash["daily_summary"]["tasks_completed"] == 1
    assert dash["daily_summary"]["tasks_total"] == 2
    assert dash["daily_summary"]["completed_count"] == 2
    assert dash["daily_summary"]["total_count"] == 4
    assert dash["daily_summary"]["completion_rate"] == 50.0

    # Streak summary reflects real 2-day streak
    assert dash["streak_summary"]["best_current_streak"] == 2
    assert dash["streak_summary"]["best_current_streak_habit_name"] == "Thiền buổi sáng"
    assert dash["streak_summary"]["active_streaks_count"] == 1
    assert dash["streak_summary"]["total_active_habits"] == 3

    # Upcoming reminders populated from real habit_reminders
    assert len(dash["upcoming_reminders"]) == 1
    assert dash["upcoming_reminders"][0]["habit_id"] == h_binary["id"]
    assert dash["upcoming_reminders"][0]["is_habit_completed"] is True

    # Recent activity contains both habit_entry and task_completed events
    activity_types = {item["type"] for item in dash["recent_activity"]}
    assert "habit_entry" in activity_types
    assert "task_completed" in activity_types

    # Weekly progress has 7 days and marks today
    assert len(dash["weekly_progress"]) == 7
    today_bar = [d for d in dash["weekly_progress"] if d["is_today"]]
    assert len(today_bar) == 1

    # Search filter works across both habits & tasks
    search_res = await client.get(f"/api/v1/dashboard?date={today.isoformat()}&search=báo cáo")
    assert search_res.status_code == 200
    search_data = search_res.json()["data"]
    assert len(search_data["daily_habits"]) == 0
    assert len(search_data["tasks"]) == 1
    assert search_data["tasks"][0]["id"] == t_today["id"]


@pytest.mark.asyncio
async def test_dashboard_and_tasks_enforce_strict_user_isolation(client: AsyncClient) -> None:
    await _register(client, display_name="User A")
    today = date.today()
    t_a = (
        await client.post(
            "/api/v1/tasks",
            json={"title": "Secret Task A", "due_date": today.isoformat()},
        )
    ).json()["data"]

    # Switch to User B
    client.cookies.clear()
    await _register(client, display_name="User B")

    dash_b = (await client.get("/api/v1/dashboard")).json()["data"]
    assert dash_b["tasks"] == []
    assert (await client.get(f"/api/v1/tasks/{t_a['id']}")).status_code == 404
    assert (await client.post(f"/api/v1/tasks/{t_a['id']}/complete")).status_code == 404
    assert (await client.delete(f"/api/v1/tasks/{t_a['id']}")).status_code == 404
