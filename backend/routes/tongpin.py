"""同频 endpoints (daily questions, twin guesses, matches), buddy nudges, search and single-post reads."""
import asyncio
import os
from typing import List

from fastapi import APIRouter
from pydantic import BaseModel, Field

import crud
import tongpin

router = APIRouter()


def _user(token: str):
    token = (token or "").strip()
    return crud.get_user_by_token(token) if token else None


@router.get("/api/tongpin/today")
async def tongpin_today(user_token: str = ""):
    user = _user(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    return {"ok": True, **tongpin.today_payload(user.id)}


@router.get("/api/tongpin/status")
async def tongpin_status(user_token: str = ""):
    user = _user(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    return {"ok": True, **tongpin.status(user.id)}


class AnswerBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    topic_key: str = Field(..., max_length=32)
    option_index: int = Field(..., ge=0, le=4)


@router.post("/api/tongpin/answer")
async def tongpin_answer(req: AnswerBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result = await tongpin.answer(user.id, req.topic_key, req.option_index)
    if not result:
        return {"ok": False, "reason": "bad_topic"}
    try:
        from skill_loader import invalidate_user_twin_cache
        invalidate_user_twin_cache(user.id)
    except Exception:
        pass
    import distillation
    asyncio.create_task(distillation.maybe_redistill(user.id))
    return {"ok": True, **result}


@router.get("/api/tongpin/match")
async def tongpin_match(user_token: str = ""):
    user = _user(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    return {"ok": True, "match": tongpin.matches(user.id)}


@router.get("/api/nudges/buddy")
async def nudges_buddy(user_token: str = ""):
    user = _user(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    return {"ok": True, **tongpin.buddy_nudges(user.id)}


class NudgeBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    post_ids: List[int] = Field(default_factory=list, max_length=20)
    dismiss: bool = False


@router.post("/api/nudges/seen")
async def nudges_seen(req: NudgeBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    tongpin.nudge_mark(user.id, req.post_ids, "dismissed" if req.dismiss else "seen")
    return {"ok": True}


@router.get("/api/community/v2/search")
async def search(q: str = "", user_token: str = "", zhihu: int = 1):
    q = (q or "").strip()[:30]
    if not q:
        return {"ok": True, "people": [], "posts": [], "tags": [], "zhihu": []}
    result = await asyncio.to_thread(tongpin.search, q, _user(user_token))
    zh = []
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    if zhihu and secret and len(q) >= 2:
        try:
            import zhihu_reco
            items = await asyncio.wait_for(zhihu_reco.search(q, secret), timeout=6)
            import re as _re
            school = _re.compile(r"小学|初中|高中|中考|高考|幼儿园|孩子|宝宝|家长|[一二三四五六]年级")
            keep = [it for it in (items or []) if school.search(q) or not school.search(f"{it.get('title', '')} {it.get('summary', '')}")]
            zh = [{k: it.get(k, "") for k in ("title", "url", "summary", "votes")} for it in keep[:5]]
        except Exception:
            zh = []
    return {"ok": True, **result, "zhihu": zh}


@router.get("/api/community/v2/posts/{post_id}")
async def one_post(post_id: int, user_token: str = ""):
    import community_v2 as v2
    from db import SessionLocal
    from models import CommunityBookmark, CommunityLike, CommunityPost
    db = SessionLocal()
    try:
        viewer = v2._viewer(db, user_token)
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post or post.source == "preset" or not v2.can_see(db, post, viewer.id if viewer else None):
            return {"ok": False, "reason": "not_found"}
        liked = {r[0] for r in db.query(CommunityLike.post_id).filter_by(user_id=viewer.id).all()} if viewer else set()
        saved = {r[0] for r in db.query(CommunityBookmark.post_id).filter_by(user_id=viewer.id).all()} if viewer else set()
        row = v2._row(db, post, viewer, liked, saved, v2._school(v2._profile_meta(db, viewer.id)) if viewer else "")
        return {"ok": True, "post": row}
    finally:
        db.close()
