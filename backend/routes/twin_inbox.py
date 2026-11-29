"""Twin inbox (分身日报): the owner sees who chatted with their twin, rates its replies and can reply in person."""
import os
from datetime import datetime, timedelta

from fastapi import APIRouter, Query
from pydantic import BaseModel, Field

import crud
import distillation
from db import SessionLocal
from models import Message, SessionDB

router = APIRouter()
OWNER_LIVE_MINUTES = 15


def _inbox_since():
    # chats from before visitors were told the owner can read them stay private (set at launch on prod)
    raw = os.getenv("DARLINK_TWIN_INBOX_SINCE", "").strip()
    try:
        return datetime.fromisoformat(raw.replace("Z", "")) if raw else None
    except ValueError:
        return None


def _visible(msgs):
    since = _inbox_since()
    return [m for m in msgs if not since or (m.created_at and m.created_at >= since)]


def _owner(token: str):
    return crud.get_user_by_token(token.strip()) if token and token.strip() else None


def _skill(owner_id: int) -> str:
    return crud.contextual_skill_name("user_twin", f"user-{owner_id}")


def _iso(value):
    return value.isoformat() + "Z" if value else None


def _role(db_role: str) -> str:
    return {"user": "visitor", "owner": "owner"}.get(db_role, "twin")


def _visitor_card(user_id: int) -> dict:
    data = crud.get_onboarding_profile_by_user_id(user_id) or {}
    ob = data.get("onboarding") or {}
    q = ob.get("questionnaire") or {}
    listings = data.get("plaza_listings") or {}
    published = any((v or {}).get("published") for v in listings.values()) or (data.get("plaza_listing") or {}).get("published")
    return {"name": q.get("nickname") or ob.get("twinName") or "同学", "school": q.get("school") or "",
            "major": q.get("majorDirection") or "", "profile_id": f"user-{user_id}" if published else ""}


def owner_live(session_id: str) -> bool:
    """The owner replied in person recently: the twin stays quiet so it does not talk over them."""
    db = SessionLocal()
    try:
        m = db.query(Message).filter_by(session_id=session_id, role="owner").order_by(Message.id.desc()).first()
        return bool(m and m.created_at and datetime.utcnow() - m.created_at < timedelta(minutes=OWNER_LIVE_MINUTES))
    finally:
        db.close()


def _owned_session(db, session_id: str, owner_id: int):
    s = db.query(SessionDB).filter_by(id=session_id).first()
    if not s or s.skill_name != _skill(owner_id) or s.user_id == owner_id:
        return None
    return s


@router.get("/api/twin/inbox")
async def twin_inbox(user_token: str = Query("")):
    owner = _owner(user_token)
    if not owner:
        return {"ok": False, "reason": "auth_required"}
    db = SessionLocal()
    try:
        sessions = (db.query(SessionDB).filter(SessionDB.skill_name == _skill(owner.id), SessionDB.user_id != owner.id)
                    .order_by(SessionDB.last_at.desc()).limit(30).all())
        day_ago = datetime.utcnow() - timedelta(hours=24)
        items, unrated_total = [], 0
        for s in sessions:
            msgs = _visible(db.query(Message).filter_by(session_id=s.id).order_by(Message.id.asc()).all())
            if not any(m.role == "user" for m in msgs):
                continue  # they opened the chat but never said anything
            unrated = sum(1 for m in msgs if m.role == "bot" and not (m.meta or {}).get("owner_feedback"))
            unrated_total += unrated
            items.append({
                "session_id": s.id, "visitor": _visitor_card(s.user_id), "count": len(msgs), "unrated": unrated,
                "last_at": _iso(s.last_at), "recent": bool(s.last_at and s.last_at > day_ago),
                "waiting": msgs[-1].role == "user" and any(m.role == "owner" for m in msgs),
                "preview": [{"role": _role(m.role), "text": (m.text or "")[:60]} for m in msgs[-2:]],
            })
        return {"ok": True, "items": items, "visitors_24h": sum(1 for i in items if i["recent"]), "visitors_total": len(items),
                "unrated": unrated_total, "calibrations": len(distillation.get_twin_feedback(owner.id))}
    finally:
        db.close()


@router.get("/api/twin/inbox/thread")
async def twin_inbox_thread(session_id: str = Query(..., max_length=64), user_token: str = Query("")):
    owner = _owner(user_token)
    if not owner:
        return {"ok": False, "reason": "auth_required"}
    db = SessionLocal()
    try:
        s = _owned_session(db, session_id, owner.id)
        if not s:
            return {"ok": False, "reason": "not_found"}
        msgs = _visible(db.query(Message).filter_by(session_id=s.id).order_by(Message.id.asc()).limit(200).all())
        return {"ok": True, "visitor": _visitor_card(s.user_id), "owner_live": owner_live(s.id),
                "messages": [{"id": m.id, "role": _role(m.role), "text": m.text or "", "created_at": _iso(m.created_at),
                              "feedback": (m.meta or {}).get("owner_feedback")} for m in msgs]}
    finally:
        db.close()


class FeedbackBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    message_id: int
    verdict: str = Field(..., pattern="^(like|unlike|fix)$")
    correction: str = Field("", max_length=200)


@router.post("/api/twin/feedback")
async def twin_feedback(req: FeedbackBody):
    owner = _owner(req.user_token)
    if not owner:
        return {"ok": False, "reason": "auth_required"}
    if req.verdict == "fix" and not req.correction.strip():
        return {"ok": False, "reason": "empty_correction"}
    db = SessionLocal()
    try:
        m = db.query(Message).filter_by(id=req.message_id).first()
        if not m or m.role != "bot" or not _owned_session(db, m.session_id, owner.id) or not _visible([m]):
            return {"ok": False, "reason": "not_found"}
        prev = (db.query(Message).filter(Message.session_id == m.session_id, Message.id < m.id, Message.role == "user")
                .order_by(Message.id.desc()).first())
        feedback = {"verdict": req.verdict, "correction": req.correction.strip(), "at": datetime.utcnow().isoformat()}
        meta = dict(m.meta or {})
        meta["owner_feedback"] = feedback
        m.meta = meta
        visitor_text, twin_text = (prev.text if prev else ""), m.text
        db.commit()
    finally:
        db.close()
    total = distillation.record_twin_feedback(owner.id, req.message_id, visitor_text, twin_text, req.verdict, req.correction)
    return {"ok": True, "feedback": feedback, "calibrations": total}


class ReplyBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    session_id: str = Field(..., max_length=64)
    text: str = Field(..., max_length=500)


@router.post("/api/twin/reply")
async def twin_reply(req: ReplyBody):
    """The owner answers in person inside their twin's chat; the twin pauses while they are around."""
    owner = _owner(req.user_token)
    text = (req.text or "").strip()
    if not owner:
        return {"ok": False, "reason": "auth_required"}
    if not text:
        return {"ok": False, "reason": "empty"}
    db = SessionLocal()
    try:
        s = _owned_session(db, req.session_id, owner.id)
        if not s:
            return {"ok": False, "reason": "not_found"}
    finally:
        db.close()
    mid = crud.add_message(req.session_id, owner.id, "owner", text, {"real": True})
    crud.touch_session(req.session_id)
    return {"ok": True, "message": {"id": mid, "role": "owner", "text": text, "created_at": _iso(datetime.utcnow())}}
