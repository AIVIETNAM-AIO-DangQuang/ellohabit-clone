from __future__ import annotations

import uuid


def unique_email(prefix: str = "user") -> str:
    """Generate a deterministic-format unique email for isolated test cases."""
    return f"{prefix}-{uuid.uuid4().hex[:8]}@example.test"


def unique_idempotency_key() -> str:
    """Generate a UUIDv4 Idempotency-Key header value for API tests."""
    return str(uuid.uuid4())
