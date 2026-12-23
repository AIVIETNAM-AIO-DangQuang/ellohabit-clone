from __future__ import annotations

from decimal import Decimal


def convert_seconds_to_habit_amount(elapsed_sec: int, *, tracking_type: str, unit: str) -> Decimal:
    """Convert elapsed timer seconds to the linked habit's measurement unit (FR-10.4, BR-10.2).

    - Binary habits always record `1`.
    - Time-based units (`giây`/`sec`, `phút`/`min`, `giờ`/`hour`) convert proportionally.
    - Other numeric units record `1` completed session.
    """
    if elapsed_sec < 1:
        raise ValueError("Thời lượng phiên phải từ 1 giây trở lên.")

    if tracking_type == "binary":
        return Decimal("1")

    u = unit.strip().lower()
    if any(k in u for k in ("giây", "sec", "second")):
        return Decimal(elapsed_sec)
    if any(k in u for k in ("phút", "phut", "min", "minute")):
        minutes = (Decimal(elapsed_sec) / Decimal("60")).quantize(Decimal("0.01"))
        return max(Decimal("0.01"), minutes)
    if any(k in u for k in ("giờ", "gio", "hour", "hr")):
        hours = (Decimal(elapsed_sec) / Decimal("3600")).quantize(Decimal("0.01"))
        return max(Decimal("0.01"), hours)
    return Decimal("1")
