from __future__ import annotations

import base64
import json
from typing import Any

from app.core.errors import AppError


def encode_cursor(payload: dict[str, Any]) -> str:
    """Encode an opaque cursor payload to URL-safe Base64."""
    raw = json.dumps(payload, separators=(",", ":"), default=str).encode("utf-8")
    return base64.urlsafe_b64encode(raw).decode("ascii")


def decode_cursor(cursor: str) -> dict[str, Any]:
    """Decode a URL-safe Base64 cursor or raise a 400 AppError."""
    try:
        padded = cursor + "=" * (-len(cursor) % 4)
        decoded = base64.urlsafe_b64decode(padded.encode("ascii"))
        parsed = json.loads(decoded.decode("utf-8"))
        if not isinstance(parsed, dict):
            raise ValueError("Cursor payload must be a JSON object.")
        return parsed
    except Exception as exc:
        raise AppError(
            code="INVALID_CURSOR",
            message="Tham số phân trang (cursor) không hợp lệ.",
            status_code=400,
        ) from exc
