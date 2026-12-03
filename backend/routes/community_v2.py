"""Community v2 endpoints (post types, polls, buddy joins, bookmarks, link previews, twin drafts)."""
from typing import Any, Dict, List

from fastapi import APIRouter
from pydantic import BaseModel, Field

import community_v2 as v2
import crud

router = APIRouter(prefix="/api/community/v2")


def _user(token: str):
    token = (token or "").strip()
    return crud.get_user_by_token(token) if token else None


@router.get("/feed")
async def feed(user_token: str = "", tab: str = "recommend", tag: str = "", sort: str = ""):
    tab = tab if tab in {"recommend", "latest", "school", "buddy", "poll", "who", "play", "saved"} else "recommend"
    return v2.feed(user_token, tab, tag[:16], sort="new" if sort == "new" else "")


class PostBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    kind: str = Field("note", max_length=8)
    title: str = Field("", max_length=60)
    body: str = Field("", max_length=1500)
    tags: List[str] = Field(default_factory=list, max_length=6)
    image_url: str = Field("", max_length=1_300_000)
    extra: Dict[str, Any] = Field(default_factory=dict)
    visibility: str = Field("public", max_length=8)


@router.post("/posts")
async def create(req: PostBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    from routes.community import _clean_image_url
    if req.kind == "who":  # the twin answers the same question without seeing the real answer
        import random
        import who
        question = v2._clean(req.title or (req.extra or {}).get("question"), 40)
        real = who._norm((req.extra or {}).get("answer") or "")
        if not question or not real:
            return {"ok": False, "reason": "empty"}
        twin = await who._twin_answer(user.id, question, len(real), v2.who_examples(user.id))
        if not twin:
            return {"ok": False, "reason": "twin_busy"}
        real_is = random.choice("AB")
        req.extra = {"question": question, "real_is": real_is, "A": real if real_is == "A" else twin, "B": twin if real_is == "A" else real}
        req.title, req.body, req.image_url = question, question, ""
    post, reason = v2.create(user.id, req.kind, req.title, req.body, req.tags, _clean_image_url(req.image_url), req.extra,
                             "friends" if req.visibility == "friends" else "public")
    if post:
        import asyncio
        import distillation
        asyncio.create_task(distillation.maybe_redistill(user.id))
    return {"ok": True, "post": post} if post else {"ok": False, "reason": reason}


class TokenBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    option: int = Field(0, ge=0, le=5)


@router.post("/posts/{post_id}/vote")
async def vote(post_id: int, req: TokenBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result = v2.vote(user.id, post_id, req.option)
    return {"ok": True, "extra": result} if result else {"ok": False, "reason": "bad_vote"}


@router.post("/posts/{post_id}/join")
async def join(post_id: int, req: TokenBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result, reason = v2.join(user.id, post_id)
    return {"ok": True, "extra": result} if result else {"ok": False, "reason": reason}


@router.post("/posts/{post_id}/bookmark")
async def bookmark(post_id: int, req: TokenBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result = v2.toggle_bookmark(user.id, post_id)
    return {"ok": True, **result} if result else {"ok": False, "reason": "not_found"}


@router.get("/link-preview")
async def link_preview(url: str = "", user_token: str = ""):
    if not _user(user_token):
        return {"ok": False, "reason": "auth_required"}
    return await v2.link_preview(url)


class DraftBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    kind: str = Field("note", max_length=8)
    hint: str = Field("", max_length=120)


@router.post("/draft")
async def draft(req: DraftBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result = await v2.twin_draft(user.id, req.kind, req.hint.strip())
    return {"ok": True, **result} if result else {"ok": False, "reason": "model_unavailable"}


@router.get("/moments")
async def moments(user_token: str = ""):
    return v2.moments(user_token)
