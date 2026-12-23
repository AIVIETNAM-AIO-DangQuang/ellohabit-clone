from __future__ import annotations

from datetime import UTC, date, datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError


def is_valid_iana_timezone(tz_name: str) -> bool:
    """Validate whether a string is a valid IANA timezone identifier."""
    if not tz_name or not tz_name.strip():
        return False
    try:
        ZoneInfo(tz_name.strip())
    except ZoneInfoNotFoundError:
        return False
    return True


def get_zone_info(tz_name: str) -> ZoneInfo:
    """Resolve an IANA timezone identifier or raise ValueError."""
    if not is_valid_iana_timezone(tz_name):
        raise ValueError(f"Invalid IANA timezone: {tz_name!r}")
    return ZoneInfo(tz_name.strip())


def today_in_timezone(tz_name: str, *, now_utc: datetime | None = None) -> date:
    """Return the current calendar date (`YYYY-MM-DD`) in the user's IANA timezone."""
    reference = now_utc or datetime.now(UTC)
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=UTC)
    return reference.astimezone(get_zone_info(tz_name)).date()
