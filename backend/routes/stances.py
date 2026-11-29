"""Stance cards and twin-written takes.

GET  /api/stances/next     next stance card for the user (from their own ranked feed)
POST /api/stances/answer   save a stance, return how everyone voted
GET  /api/stances/mine     the user's opinion profile
POST /api/twin/take        a short comment / hot take written by the user's twin, in their voice
"""
from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

import crud
import stances

router = APIRouter()


def _user(token: str):
    token = (token or "").strip()
    return crud.get_user_by_token(token) if token else None


@router.get("/api/stances/next")
async def stances_next(user_token: str = "", skip: str = ""):
    from routes.zhihu import zhihu_feed

    user = _user(user_token)
    feed = await zhihu_feed(user_token=user_token if user else "", tab="foryou")
    skip_keys = {k for k in skip.split(",") if k}
    card = await stances.next_card(user.id if user else None, feed.get("items") or [], skip_keys)
    if not card:
        return {"ok": False, "reason": "no_topic"}
    return {"ok": True, "card": card, **stances.distribution(card["topic_key"], card["options"])}


class AnswerBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    topic_key: str = Field(..., max_length=32)
    option_index: int = Field(..., ge=0, le=4)
    reason: str = Field("", max_length=200)


@router.post("/api/stances/answer")
async def stances_answer(req: AnswerBody):
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    result = stances.save_answer(user.id, req.topic_key, req.option_index, req.reason)
    if not result:
        return {"ok": False, "reason": "bad_topic"}
    try:  # the twin persona caches its prompt; refresh so the new opinion is used right away
        from skill_loader import invalidate_user_twin_cache
        invalidate_user_twin_cache(user.id)
    except Exception:
        pass
    return {"ok": True, **result}


@router.get("/api/stances/mine")
async def stances_mine(user_token: str = ""):
    user = _user(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    return {"ok": True, "stances": stances.user_stances(user.id, 30)}


class TakeBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    topic_key: str = Field("", max_length=32)
    title: str = Field("", max_length=200)
    context: str = Field("", max_length=600)
    kind: str = Field("comment", max_length=12)


@router.post("/api/twin/take")
async def twin_take(req: TakeBody):
    """The user's twin writes a short comment on a topic, in the owner's voice and stance."""
    user = _user(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    import distillation
    from zhihu_reco import _llm

    topic = stances.get_topic(req.topic_key) if req.topic_key else None
    title = (topic or {}).get("question") or req.title.strip()
    if not title:
        return {"ok": False, "reason": "no_topic"}
    mine = next((s for s in stances.user_stances(user.id, 50) if topic and s["topic_key"] == topic["topic_key"]), None)
    system = distillation.build_plaza_twin_system_prompt(user.id, "zhHans", adaptive_lang=False)
    stance_note = f"你在这个话题上的立场是「{mine['stance']}」" + (f"，理由：{mine['reason']}" if mine and mine["reason"] else "") if mine else "按你的性格和价值观自然表达立场"
    length = "一句话，不超过 40 个字，有个性、有态度" if req.kind == "take" else "2 到 3 句，不超过 90 个字，像真人随手写的评论"
    user_prompt = (
        f"话题：{title}\n" + (f"补充：{req.context.strip()[:300]}\n" if req.context.strip() else "")
        + f"{stance_note}。\n请以你本人的口吻写一条评论：{length}。不要 markdown、不要引号、不要说自己是 AI、不要@任何人。"
    )
    try:
        text = (await _llm(system, user_prompt, max_tokens=220)).strip().strip("\"“”")
    except Exception as exc:
        print(f"⚠ twin take failed: {type(exc).__name__}: {exc}")
        return {"ok": False, "reason": "model_unavailable"}
    return {"ok": True, "text": text[:200], "stance": (mine or {}).get("stance", "")}
