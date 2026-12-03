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
        "summary": _clean_text(re.sub(r"\[(图片|视频|动图|链接)\]", " ", str(summary or "")), 140),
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
async def zhihu_hot(fresh: int = 0):
    # The refresh button asks for fresh=1: refetch unless the list is under a minute old.
    max_age = 60 if fresh else _cache_seconds()
    now = time.time()
    cached = _cache["payload"]
    if cached and now - _cache["at"] < max_age:
        return cached
    async with _lock:
        cached = _cache["payload"]
        if cached and time.time() - _cache["at"] < max_age:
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


# ---------------- personalised feed ("为你推荐") ----------------
import crud  # noqa: E402
import zhihu_reco  # noqa: E402
from pydantic import BaseModel, Field  # noqa: E402


def _user_from_token(token: str):
    token = (token or "").strip()
    return crud.get_user_by_token(token) if token else None


@router.get("/api/community/zhihu-feed")
async def zhihu_feed(user_token: str = "", tab: str = "foryou", fresh: int = 0):
    hot = await zhihu_hot(1 if fresh else 0)
    hot_items = (hot.get("items") or []) if hot.get("ok") else []
    zhihu_reco.ensure_classified(hot_items)

    if tab == "hot":  # the hot list itself, minus topics that don't belong on a campus app
        items = []
        for item in hot_items:
            cls = zhihu_reco.item_class(item)
            if not cls["blocked"]:
                items.append({**item, "source": "hot", "category": cls["category"], "reason": "知乎热榜"})
        return {"ok": bool(items), "tab": "hot", "personalized": False, "items": items,
                "updated_at": hot.get("updated_at")}

    user = _user_from_token(user_token)
    interests, feedback, pending, searched = None, {}, False, []
    if user:
        ready = zhihu_reco.ensure_interests(user.id)
        state = zhihu_reco._user_state(user.id)
        interests = state.get("interests")
        feedback = state.get("feedback") or {}
        pending = not ready
        if interests:
            secret = _secret()
            results = await asyncio.gather(
                *(zhihu_reco.search(q["q"], secret) for q in interests.get("queries") or []),
                return_exceptions=True,
            )
            for result in results:
                if isinstance(result, list):
                    searched.extend(result)
    items = zhihu_reco.rank_items(hot_items, searched, interests, feedback)
    return {
        "ok": bool(items),
        "tab": "foryou",
        "personalized": bool(interests),
        "pending": pending,
        "interests": [q["q"] for q in (interests or {}).get("queries") or []],
        "items": items,
        "updated_at": hot.get("updated_at"),
    }


class ZhihuFeedbackBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    url: str = Field("", max_length=500)
    category: str = Field("", max_length=20)
    action: str = Field(..., max_length=10)


@router.post("/api/community/zhihu-feedback")
async def zhihu_feedback(req: ZhihuFeedbackBody):
    user = _user_from_token(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    if req.action not in {"click", "discuss", "hide"}:
        return {"ok": False, "reason": "bad_action"}
    zhihu_reco.record_feedback(user.id, req.url, req.category, req.action)
    return {"ok": True}
