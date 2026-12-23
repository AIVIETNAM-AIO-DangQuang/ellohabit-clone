from __future__ import annotations

import re
from html import unescape

import nh3

_ALLOWED_TAGS: set[str] = {
    "p",
    "br",
    "strong",
    "b",
    "em",
    "i",
    "u",
    "s",
    "ul",
    "ol",
    "li",
    "blockquote",
    "h2",
    "h3",
    "code",
    "pre",
    "a",
    "span",
}

_ALLOWED_ATTRIBUTES: dict[str, set[str]] = {
    "a": {"href", "title", "target"},
    "li": {"data-checked"},
}

_URL_SCHEMES: set[str] = {"http", "https", "mailto"}
_TAG_STRIP_RE = re.compile(r"<[^>]+>")
_WS_COLLAPSE_RE = re.compile(r"\s+")


def sanitize_rich_html(raw_html: str) -> str:
    """Sanitize user-authored rich text HTML using nh3 allowlist (blocks XSS & javascript: URLs)."""
    cleaned: str = nh3.clean(
        raw_html,
        tags=_ALLOWED_TAGS,
        attributes=_ALLOWED_ATTRIBUTES,
        url_schemes=_URL_SCHEMES,
        link_rel="noopener noreferrer nofollow",
    )
    return cleaned.strip()


def extract_plain_text(html_content: str) -> str:
    """Extract normalized plain text from sanitized HTML for validation and full-text search."""
    without_tags = _TAG_STRIP_RE.sub(" ", html_content)
    unescaped = unescape(without_tags)
    return _WS_COLLAPSE_RE.sub(" ", unescaped).strip()
