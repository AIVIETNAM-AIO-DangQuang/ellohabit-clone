from __future__ import annotations

from dataclasses import dataclass

DAY_SEC = 86_400

STANDARD_MILESTONES: tuple[tuple[str, int], ...] = (
    ("1 ngày", 1 * DAY_SEC),
    ("3 ngày", 3 * DAY_SEC),
    ("1 tuần", 7 * DAY_SEC),
    ("2 tuần", 14 * DAY_SEC),
    ("1 tháng", 30 * DAY_SEC),
    ("2 tháng", 60 * DAY_SEC),
    ("3 tháng", 90 * DAY_SEC),
    ("6 tháng", 180 * DAY_SEC),
    ("9 tháng", 270 * DAY_SEC),
    ("1 năm", 365 * DAY_SEC),
    ("18 tháng", 547 * DAY_SEC),
    ("2 năm", 730 * DAY_SEC),
    ("3 năm", 1095 * DAY_SEC),
    ("4 năm", 1460 * DAY_SEC),
)


@dataclass(frozen=True)
class QuitMilestoneItem:
    label: str
    target_sec: int
    achieved: bool
    progress_ratio: float


@dataclass(frozen=True)
class QuitMilestoneProgress:
    elapsed_sec: int
    milestones: list[QuitMilestoneItem]
    achieved_count: int
    next_milestone_label: str
    next_milestone_target_sec: int
    next_milestone_progress_ratio: float


def calculate_quit_milestones(elapsed_sec: int) -> QuitMilestoneProgress:
    """Compute progress across 14 standard milestones plus dynamic 5+ year milestones (FR-11.4)."""
    safe_elapsed = max(0, elapsed_sec)
    items: list[QuitMilestoneItem] = []

    for label, target_sec in STANDARD_MILESTONES:
        achieved = safe_elapsed >= target_sec
        ratio = 1.0 if achieved else round(min(1.0, safe_elapsed / target_sec), 4)
        items.append(
            QuitMilestoneItem(
                label=label,
                target_sec=target_sec,
                achieved=achieved,
                progress_ratio=ratio,
            )
        )

    # Dynamic yearly milestones beyond 4 years
    year_num = 5
    while safe_elapsed >= (year_num - 1) * 365 * DAY_SEC:
        target_sec = year_num * 365 * DAY_SEC
        achieved = safe_elapsed >= target_sec
        ratio = 1.0 if achieved else round(min(1.0, safe_elapsed / target_sec), 4)
        items.append(
            QuitMilestoneItem(
                label=f"{year_num} năm",
                target_sec=target_sec,
                achieved=achieved,
                progress_ratio=ratio,
            )
        )
        if not achieved:
            break
        year_num += 1

    achieved_count = sum(1 for m in items if m.achieved)
    next_item = next((m for m in items if not m.achieved), items[-1])

    return QuitMilestoneProgress(
        elapsed_sec=safe_elapsed,
        milestones=items,
        achieved_count=achieved_count,
        next_milestone_label=next_item.label,
        next_milestone_target_sec=next_item.target_sec,
        next_milestone_progress_ratio=next_item.progress_ratio,
    )
