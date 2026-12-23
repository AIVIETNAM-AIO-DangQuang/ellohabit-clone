from __future__ import annotations

from datetime import UTC, date, datetime
from unittest.mock import patch

import pytest
from httpx import AsyncClient

from tests.factories import unique_email


async def _register(
    client: AsyncClient,
    *,
    display_name: str = "Task Calendar User",
    timezone: str = "UTC",
) -> str:
    email = unique_email("taskcal")
    res = await client.post(
        "/api/v1/auth/register",
        json={
            "display_name": display_name,
            "email": email,
            "password": "TaskCalPass123",
            "timezone": timezone,
        },
    )
    assert res.status_code == 201, res.text
    return email


@pytest.mark.asyncio
async def test_task_lists_crud_default_protection_and_reassignment(client: AsyncClient) -> None:
    await _register(client)

    lists = (await client.get("/api/v1/task-lists")).json()["data"]
    assert len(lists) == 1
    default_id = lists[0]["id"]
    assert lists[0]["is_default"] is True

    # Cannot delete default list -> 400
    del_default = await client.delete(f"/api/v1/task-lists/{default_id}")
    assert del_default.status_code == 400

    # Create custom list
    work = (
        await client.post(
            "/api/v1/task-lists",
            json={"name": "Công việc", "icon": "briefcase", "color": "teal"},
        )
    ).json()["data"]
    work_id = work["id"]

    # Duplicate list name -> 409
    dup = await client.post(
        "/api/v1/task-lists",
        json={"name": "công việc", "icon": "briefcase", "color": "teal"},
    )
    assert dup.status_code == 409

    # Create task in custom list
    t_res = await client.post(
        "/api/v1/tasks",
        json={
            "title": "Chuẩn bị kế hoạch Q2",
            "task_list_id": work_id,
            "category": "Kế hoạch",
            "priority": "high",
            "due_date": "2026-04-15",
        },
    )
    assert t_res.status_code == 201
    task_id = t_res.json()["data"]["id"]

    # Delete custom list -> task atomically reassigned to default list!
    del_work = await client.delete(f"/api/v1/task-lists/{work_id}")
    assert del_work.status_code == 200

    task_after = (await client.get(f"/api/v1/tasks/{task_id}")).json()["data"]
    assert task_after["task_list_id"] == default_id


@pytest.mark.asyncio
async def test_recurring_task_completion_history_dedup_and_scope_delete(
    client: AsyncClient,
) -> None:
    await _register(client)

    # Validation: recurring task without due_date -> 422
    bad_rec = await client.post(
        "/api/v1/tasks",
        json={
            "title": "Họp định kỳ thiếu ngày",
            "recurrence": {"recurrence_type": "weekly", "interval_value": 1},
        },
    )
    assert bad_rec.status_code == 422

    # Validation: end_date < due_date -> 422
    bad_span = await client.post(
        "/api/v1/tasks",
        json={
            "title": "Sự kiện sai ngày",
            "due_date": "2026-04-15",
            "end_date": "2026-04-10",
        },
    )
    assert bad_span.status_code == 422

    fixed_utc = datetime(2026, 4, 6, 9, 0, tzinfo=UTC)
    with patch("app.shared.timezone.datetime") as mock_dt:
        mock_dt.now.return_value = fixed_utc

        # Create weekly recurring task on Mon 2026-04-06
        create_res = await client.post(
            "/api/v1/tasks",
            json={
                "title": "Họp giao ban đầu tuần",
                "category": "Team",
                "priority": "high",
                "due_date": "2026-04-06",
                "due_time": "09:00:00",
                "end_time": "10:00:00",
                "recurrence": {
                    "recurrence_type": "weekly",
                    "interval_value": 1,
                    "end_type": "never",
                },
            },
        )
        assert create_res.status_code == 201, create_res.text
        t1 = create_res.json()["data"]
        assert t1["recurrence"] is not None

        # Complete t1 -> preserves completed history AND creates next_task on 2026-04-13
        comp1 = await client.post(f"/api/v1/tasks/{t1['id']}/complete")
        assert comp1.status_code == 200
        comp1_data = comp1.json()["data"]
        assert comp1_data["task"]["status"] == "completed"
        assert comp1_data["next_task"] is not None
        t2 = comp1_data["next_task"]
        assert t2["due_date"] == "2026-04-13"
        assert t2["status"] == "pending"

        # Completing t1 a second time does NOT create duplicate next_task
        comp1_again = await client.post(f"/api/v1/tasks/{t1['id']}/complete")
        assert comp1_again.status_code == 200
        assert comp1_again.json()["data"]["next_task"] is None

        # Search & filter tasks (status=completed preserves t1 history)
        completed_res = await client.get("/api/v1/tasks?status=completed&search=giao ban")
        completed_list = completed_res.json()["data"]
        assert len(completed_list) == 1
        assert completed_list[0]["id"] == t1["id"]

        # Delete t2 with scope=this_and_future -> stops recurrence, keeps completed t1 intact!
        del_future = await client.delete(f"/api/v1/tasks/{t2['id']}?scope=this_and_future")
        assert del_future.status_code == 200
        assert (await client.get(f"/api/v1/tasks/{t1['id']}")).status_code == 200
        assert (await client.get(f"/api/v1/tasks/{t2['id']}")).status_code == 404


@pytest.mark.asyncio
async def test_calendar_day_week_month_multiday_overlap_virtual_and_timezone(
    client: AsyncClient,
) -> None:
    # User in Asia/Ho_Chi_Minh (+07:00)
    await _register(client, timezone="Asia/Ho_Chi_Minh")

    # 2026-04-05 18:00 UTC = 2026-04-06 01:00 in Asia/Ho_Chi_Minh (Monday!)
    fixed_utc = datetime(2026, 4, 5, 18, 0, tzinfo=UTC)
    with patch("app.shared.timezone.datetime") as mock_dt:
        mock_dt.now.return_value = fixed_utc

        # 1. Create daily habit with 08:00 reminder and log completion on Apr 6
        h_res = await client.post(
            "/api/v1/habits",
            json={
                "name": "Đọc sách sáng",
                "tracking_type": "binary",
                "start_date": "2026-04-01",
                "reminders": [
                    {
                        "reminder_time": "08:00:00",
                        "weekdays": [0, 1, 2, 3, 4, 5, 6],
                        "enabled": True,
                    }
                ],
            },
        )
        assert h_res.status_code == 201
        habit_id = h_res.json()["data"]["id"]
        await client.post(
            f"/api/v1/habits/{habit_id}/entries",
            json={"entry_date": "2026-04-06", "status": "logged"},
        )

        # 2. Multi-day spanning task Apr 6 .. Apr 8 (3 days)
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Hội thảo công nghệ 3 ngày",
                "due_date": "2026-04-06",
                "end_date": "2026-04-08",
                "priority": "high",
            },
        )

        # 3. Overlapping timed tasks on Apr 6 (08:00-09:00 and 08:30-09:30)
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Họp khách hàng A",
                "due_date": "2026-04-06",
                "due_time": "08:00:00",
                "end_time": "09:00:00",
            },
        )
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Review thiết kế",
                "due_date": "2026-04-06",
                "due_time": "08:30:00",
                "end_time": "09:30:00",
            },
        )

        # 4. Weekly recurring task starting Apr 6 -> virtual projections Apr 13, 20, 27
        await client.post(
            "/api/v1/tasks",
            json={
                "title": "Đồng bộ sprint tuần",
                "due_date": "2026-04-06",
                "recurrence": {"recurrence_type": "weekly", "interval_value": 1},
            },
        )

        # Verify DAY view (Apr 6 local today)
        day_url = "/api/v1/calendar?view=day&anchor_date=2026-04-06&include_completed=true"
        day_cal = (await client.get(day_url)).json()["data"]
        assert day_cal["today_local"] == "2026-04-06"
        assert len(day_cal["daily_summaries"]) == 1
        # 3 overlapping timed blocks at 08:00–09:30 (habit reminder + 2 tasks)
        assert len(day_cal["timed_blocks"]) == 3

        # Filter include_completed=false hides completed habit on Apr 6
        day_filt_url = "/api/v1/calendar?view=day&anchor_date=2026-04-06&include_completed=false"
        day_filtered = (await client.get(day_filt_url)).json()["data"]
        assert all(not b["is_completed"] for b in day_filtered["timed_blocks"])
        assert len(day_filtered["timed_blocks"]) == 2

        # Verify WEEK view spans Mon Apr 6 .. Sun Apr 12 and multi-day task appears on Apr 6, 7, 8
        week_cal = (await client.get("/api/v1/calendar?view=week&anchor_date=2026-04-06")).json()[
            "data"
        ]
        assert week_cal["window_start"] == "2026-04-06"
        assert week_cal["window_end"] == "2026-04-12"
        span_dates = sorted(
            e["date"]
            for e in week_cal["all_day_items"]
            if e["title"] == "Hội thảo công nghệ 3 ngày"
        )
        assert span_dates == ["2026-04-06", "2026-04-07", "2026-04-08"]

        # Verify MONTH view projects virtual weekly occurrences without DB duplication
        month_cal = (await client.get("/api/v1/calendar?view=month&anchor_date=2026-04-06")).json()[
            "data"
        ]
        virtual_dates = sorted(
            e["date"]
            for e in month_cal["all_day_items"]
            if e["title"] == "Đồng bộ sprint tuần" and e["is_virtual"]
        )
        assert "2026-04-13" in virtual_dates
        assert "2026-04-20" in virtual_dates
        assert "2026-04-27" in virtual_dates
        assert len(month_cal["upcoming_items"]) > 0


@pytest.mark.asyncio
async def test_tasks_and_calendar_strict_user_authorization(client: AsyncClient) -> None:
    await _register(client, display_name="Owner A")
    list_a = (await client.post("/api/v1/task-lists", json={"name": "Private A"})).json()["data"][
        "id"
    ]
    task_a = (
        await client.post(
            "/api/v1/tasks",
            json={"title": "Confidential A", "task_list_id": list_a, "due_date": "2026-04-10"},
        )
    ).json()["data"]["id"]

    # Switch to User B
    client.cookies.clear()
    await _register(client, display_name="User B")

    assert (await client.get(f"/api/v1/tasks/{task_a}")).status_code == 404
    patch_res = await client.patch(f"/api/v1/tasks/{task_a}", json={"title": "Hack"})
    assert patch_res.status_code == 404
    assert (await client.delete(f"/api/v1/tasks/{task_a}")).status_code == 404
    assert (await client.delete(f"/api/v1/task-lists/{list_a}")).status_code == 404

    cal_b = (await client.get("/api/v1/calendar?view=day&anchor_date=2026-04-10")).json()["data"]
    assert all(e["title"] != "Confidential A" for e in cal_b["all_day_items"])
    assert date.fromisoformat(cal_b["window_start"]) == date(2026, 4, 10)
