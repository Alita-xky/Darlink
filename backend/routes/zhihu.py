"""Zhihu hot list for the community page.

Primary source: the official Zhihu open platform (https://developer.zhihu.com, "知乎热榜 API"),
called with ZHIHU_ACCESS_SECRET from .env. Results are cached on the server (default 10 min),
so at most ~144 paid-or-free calls a day no matter how many students open the page.

While no secret is configured, ZHIHU_HOT_PUBLIC_FALLBACK=1 (default) reads the public hot-list
feed that zhihu.com itself uses. That feed is not part of the open platform; switch it off with
ZHIHU_HOT_PUBLIC_FALLBACK=0 once the official secret is in place.
"""
import asyncio
import os
import re
import time
from datetime import datetime, timezone
from typing import List, Optional

import httpx
from fastapi import APIRouter

router = APIRouter()

OFFICIAL_URL = "https://developer.zhihu.com/api/v1/content/hot_list"
PUBLIC_URL = "https://api.zhihu.com/topstory/hot-lists/total"
MAX_ITEMS = 30
BROWSER_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)

_cache: dict = {"at": 0.0, "payload": None}
_lock = asyncio.Lock()

_ALLOWED_LINK = re.compile(r"^https://(www\.zhihu\.com|zhuanlan\.zhihu\.com)/[^\s\"'<>]+$")
_ALLOWED_IMAGE = re.compile(r"^https://[a-z0-9-]+\.zhimg\.com/[^\s\"'<>]+$")


def _cache_seconds() -> int:
    try:
        return max(60, int(os.getenv("ZHIHU_HOT_CACHE_SECONDS", "600")))
    except ValueError:
        return 600


def _secret() -> str:
    return os.getenv("ZHIHU_ACCESS_SECRET", "").strip()


def _public_fallback_enabled() -> bool:
    return os.getenv("ZHIHU_HOT_PUBLIC_FALLBACK", "1").strip() == "1"


def _clean_text(value, limit: int) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    return text[:limit]


def _canonical_link(url: str) -> str:
    url = (url or "").strip()
    match = re.search(r"/questions?/(\d+)", url)
    if match and ("api.zhihu.com" in url or "/question/" in url or "/questions/" in url):
        return f"https://www.zhihu.com/question/{match.group(1)}"
    match = re.search(r"/(?:articles|p)/(\d+)", url)
    if match:
        return f"https://zhuanlan.zhihu.com/p/{match.group(1)}"
    return url


def _item(rank: int, title, url, summary="", thumbnail="", heat="") -> Optional[dict]:
    title = _clean_text(title, 120)
    link = _canonical_link(url)
    if not title or not _ALLOWED_LINK.match(link):
        return None
    image = (thumbnail or "").strip()
    return {
        "rank": rank,
        "title": title,
        "url": link,
        "summary": _clean_text(summary, 140),
        "thumbnail": image if _ALLOWED_IMAGE.match(image) else "",
        "heat": _clean_text(heat, 24),
    }


async def _fetch_official(client: httpx.AsyncClient, secret: str) -> List[dict]:
    res = await client.get(
        OFFICIAL_URL,
        params={"Limit": MAX_ITEMS},
        headers={
            "Authorization": f"Bearer {secret}",
            "X-Request-Timestamp": str(int(time.time())),
            "Content-Type": "application/json",
        },
    )
    data = res.json()
    if data.get("Code") != 0:
        raise RuntimeError(f"official hot_list code={data.get('Code')} message={data.get('Message')}")
    items = []
    for raw in (data.get("Data") or {}).get("Items") or []:
        item = _item(len(items) + 1, raw.get("Title"), raw.get("Url"), raw.get("Summary"), raw.get("ThumbnailUrl"))
        if item:
            items.append(item)
    return items[:MAX_ITEMS]


async def _fetch_public(client: httpx.AsyncClient) -> List[dict]:
    res = await client.get(PUBLIC_URL, params={"limit": MAX_ITEMS}, headers={"User-Agent": BROWSER_UA})
    res.raise_for_status()
    items = []
    for card in (res.json().get("data") or []):
        target = card.get("target") or {}
        children = card.get("children") or [{}]
        item = _item(
            len(items) + 1,
            target.get("title"),
            target.get("url"),
            target.get("excerpt"),
            (children[0] or {}).get("thumbnail"),
            card.get("detail_text"),
        )
        if item:
            items.append(item)
    return items[:MAX_ITEMS]


async def _refresh() -> dict:
    secret = _secret()
    errors = []
    async with httpx.AsyncClient(timeout=8.0) as client:
        if secret:
            try:
                return {"source": "official", "items": await _fetch_official(client, secret)}
            except Exception as exc:  # keep serving something; log why
                errors.append(f"official: {type(exc).__name__}: {exc}")
        if _public_fallback_enabled():
            try:
                return {"source": "public", "items": await _fetch_public(client)}
            except Exception as exc:
                errors.append(f"public: {type(exc).__name__}: {exc}")
    raise RuntimeError("; ".join(errors) or "no Zhihu source configured (set ZHIHU_ACCESS_SECRET)")


@router.get("/api/community/zhihu-hot")
async def zhihu_hot():
    now = time.time()
    cached = _cache["payload"]
    if cached and now - _cache["at"] < _cache_seconds():
        return cached
    async with _lock:
        cached = _cache["payload"]
        if cached and time.time() - _cache["at"] < _cache_seconds():
            return cached
        try:
            fresh = await _refresh()
        except Exception as exc:
            print(f"⚠ zhihu hot list unavailable: {exc}")
            if cached:
                return {**cached, "stale": True}
            return {"ok": False, "reason": "unavailable", "items": []}
        payload = {
            "ok": True,
            "source": fresh["source"],
            "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "items": fresh["items"],
        }
        _cache.update(at=time.time(), payload=payload)
        return payload
