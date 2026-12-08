"""游客进入: every visitor gets a private copy of the preset demo account.

Sharing one account would let everyone's chats, answers and posts re-distill the same twin, show each
visitor the previous visitor's chats and DMs, and let only the first visitor play today's questions.
A copy keeps the preset (profile, twin voice, distilled traits, and on the demo the friends and earlier
answers) while each visitor's activity only shapes their own copy. Copies stay off the plaza and carry
a numbered guest name (e.g. 体验官小周（游客5228）) so other users can tell a guest apart.
"""
import copy
import random
import secrets
import time
import uuid
from datetime import datetime
from typing import Dict, List, Optional, Tuple

from db import SessionLocal
from models import FriendRequest, User, UserProfile, UserStance

COPY_KEYS = ("onboarding", "onboarding_skill", "onboarding_skill_gen", "path_onboarding",
             "plaza_listing", "plaza_listings", "distilled_traits")
GUEST_DOMAIN = "guest.darlink"
_RECENT: Dict[str, List[float]] = {}
PER_HOUR = 20


def allow(ip: str) -> bool:
    """At most PER_HOUR new copies per address per hour."""
    now = time.time()
    hits = [t for t in _RECENT.get(ip or "?", []) if now - t < 3600]
    if len(hits) >= PER_HOUR:
        _RECENT[ip or "?"] = hits
        return False
    hits.append(now)
    _RECENT[ip or "?"] = hits
    if len(_RECENT) > 5000:
        for k in [k for k, v in _RECENT.items() if not v or now - v[-1] > 3600]:
            _RECENT.pop(k, None)
    return True


def _rename(meta: dict, suffix: str) -> str:
    ob = meta.get("onboarding") or {}
    base = ob.get("twinName") or ((ob.get("questionnaire") or {}).get("nickname")) or "游客"
    name = f"{base}（游客{suffix}）"  # no "·": the app shows only the part after it
    if ob:
        ob["twinName"] = name
        q = ob.get("questionnaire") or {}
        if q.get("nickname"):
            q["nickname"] = name
    for path in (meta.get("path_onboarding") or {}).values():
        if isinstance(path, dict) and path.get("twinName"):
            path["twinName"] = name
    listings = [meta.get("plaza_listing") or {}] + list((meta.get("plaza_listings") or {}).values())
    for listing in listings:
        if isinstance(listing, dict):
            listing["published"] = False  # copies never appear on the plaza
            card = listing.get("public_card")
            if isinstance(card, dict) and card.get("name"):
                card["name"] = name
    return name


def clone(template_email: str, skip_topic_keys: Optional[set] = None) -> Optional[Tuple[str, str]]:
    """Create a guest copy of the template account. Returns (email, user_token)."""
    db = SessionLocal()
    try:
        tpl = db.query(User).filter_by(email=template_email).first()
        if not tpl:
            return None
        email = f"guest-{secrets.token_hex(5)}@{GUEST_DOMAIN}"
        user = User(user_token=str(uuid.uuid4()), email=email, verified=True)
        db.add(user)
        db.flush()
        prof = db.query(UserProfile).filter_by(user_id=tpl.id).first()
        meta = {k: copy.deepcopy(v) for k, v in ((prof.meta or {}) if prof else {}).items() if k in COPY_KEYS}
        if isinstance(meta.get("distilled_traits"), dict):
            meta["distilled_traits"]["activity_analyzed"] = 0  # the copy starts learning from its own visitor
        _rename(meta, f"{random.randint(1000, 9999)}")
        meta["guest_copy"] = {"from": tpl.id, "created": datetime.utcnow().isoformat()}
        db.add(UserProfile(user_id=user.id, profile_text=(prof.profile_text if prof else "") or "",
                           vector=(prof.vector if prof else None), meta=meta))
        # friends and open requests of the preset (the demo judge account has a prepared circle)
        cols = [c.name for c in FriendRequest.__table__.columns if c.name != "id"]
        for fr in db.query(FriendRequest).filter((FriendRequest.from_user_id == tpl.id) | (FriendRequest.to_user_id == tpl.id)).all():
            if fr.status not in ("accepted", "pending"):
                continue
            row = {c: getattr(fr, c) for c in cols}
            if row.get("from_user_id") == tpl.id:
                if fr.status == "pending":
                    continue  # requests the preset sent are its own business
                row["from_user_id"] = user.id
            if row.get("to_user_id") == tpl.id:
                row["to_user_id"] = user.id
            for k in ("created_at", "updated_at"):
                if k in row:
                    row[k] = datetime.utcnow()
            db.add(FriendRequest(**row))
        # earlier answers (so 同频 cards work), but never today's questions: every visitor plays those
        skip = skip_topic_keys or set()
        for st in db.query(UserStance).filter_by(user_id=tpl.id).all():
            if st.topic_key in skip:
                continue
            db.add(UserStance(user_id=user.id, topic_key=st.topic_key, option_index=st.option_index,
                              reason=st.reason or "", created_at=st.created_at))
        db.commit()
        return email, user.user_token
    finally:
        db.close()
