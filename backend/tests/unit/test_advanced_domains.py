from __future__ import annotations

from decimal import Decimal

import pytest

from app.modules.quit_tracker.domain.quit_milestones import (
    DAY_SEC,
    calculate_quit_milestones,
)
from app.modules.timer.domain.timer_calculator import convert_seconds_to_habit_amount
from app.shared.sanitize import extract_plain_text, sanitize_rich_html


def test_sanitize_rich_html_blocks_xss_and_javascript_urls() -> None:
    dirty = (
        "<p>Xin chào <strong>thế giới</strong>!</p>"
        '<script>alert("xss")</script>'
        '<img src="x" onerror="alert(1)" />'
        '<a href="javascript:alert(2)">Bad Link</a>'
        '<a href="https://example.com">Good Link</a>'
    )
    cleaned = sanitize_rich_html(dirty)
    assert "<script>" not in cleaned
    assert "onerror" not in cleaned
    assert "javascript:" not in cleaned
    assert "<strong>thế giới</strong>" in cleaned
    assert 'href="https://example.com"' in cleaned
    assert extract_plain_text(cleaned) == "Xin chào thế giới ! Bad Link Good Link"


def test_timer_calculator_converts_seconds_to_units() -> None:
    assert convert_seconds_to_habit_amount(900, tracking_type="binary", unit="lần") == Decimal("1")
    assert convert_seconds_to_habit_amount(900, tracking_type="count", unit="phút") == Decimal(
        "15.00"
    )
    assert convert_seconds_to_habit_amount(1800, tracking_type="count", unit="giờ") == Decimal(
        "0.50"
    )
    assert convert_seconds_to_habit_amount(45, tracking_type="count", unit="giây") == Decimal("45")
    assert convert_seconds_to_habit_amount(600, tracking_type="count", unit="trang") == Decimal("1")
    with pytest.raises(ValueError):
        convert_seconds_to_habit_amount(0, tracking_type="count", unit="phút")


def test_quit_milestones_14_standard_and_beyond_4_years() -> None:
    # 10 days -> achieves 1 day, 3 days, 1 week (3 milestones), next is 2 weeks
    p10 = calculate_quit_milestones(10 * DAY_SEC)
    assert len(p10.milestones) == 14
    assert p10.achieved_count == 3
    assert p10.next_milestone_label == "2 tuần"
    assert 0.7 < p10.next_milestone_progress_ratio < 0.72

    # 5 years + 10 days -> achieves all 14 standard + 5 years = 15 milestones, next is 6 years
    p5y = calculate_quit_milestones((5 * 365 + 10) * DAY_SEC)
    assert p5y.achieved_count == 15
    assert p5y.next_milestone_label == "6 năm"
