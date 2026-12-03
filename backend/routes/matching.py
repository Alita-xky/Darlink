"""用户↔用户匹配路由。

GET /api/matching/matches — 基于数字人画像返回当前用户的排序候选列表。
"""

import asyncio
import os
import re
from urllib.parse import quote

import crud
import matching
import stances
import zhihu_reco
from fastapi import APIRouter, Query


def _signals(user_id):
    """Interest categories and stances used by matching v2 (both optional)."""
    interests = (zhihu_reco._user_state(user_id).get("interests") or {})
    return {
        "categories": interests.get("categories") or {},
        "stances": {s["topic_key"]: s["option_index"] for s in stances.user_stances(user_id, 50)},
    }


def _gender_ok(me_q, cand_q, intent):
    """Romance: honour both people's stated preference when both sides are known."""
    if intent != "romance":
        return True
    my_g, my_want = me_q.get("gender"), me_q.get("romanceGender")
    their_g, their_want = cand_q.get("gender"), cand_q.get("romanceGender")
    if my_want and their_g and my_want != their_g:
        return False
    if their_want and my_g and their_want != my_g:
        return False
    return True

router = APIRouter(prefix="/api/matching")


def _require_user(user_token: str):
    if not user_token:
        return None, {"ok": False, "reason": "auth_required"}
    user = crud.get_user_by_token(user_token)
    if not user:
        return None, {"ok": False, "reason": "auth_required"}
    return user, None


@router.get("/matches")
async def get_matches(
    user_token: str = Query(...),
    mode: str = Query("similar"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    user, err = _require_user(user_token)
    if err:
        return err

    if mode not in {"similar", "complementary"}:
        mode = "similar"

    me = crud.get_user_profile(user.id)
    if not me or not (me.vector or me.meta):
        return {"ok": False, "reason": "profile_not_ready"}

    me_dict = {"vector": me.vector, "meta": me.meta or {}, **_signals(user.id)}
    me_ob = (me.meta or {}).get("onboarding") or {}
    me_q = me_ob.get("questionnaire") or {}
    me_intent = matching._get_intent(me.meta or {})
    rel = crud.get_relationship_map(user.id)

    scored = []
    for cand in crud.list_match_candidates(exclude_user_id=user.id):
        status = rel.get(cand["user_id"], "none")
        if status == "accepted":
            continue  # 已是好友，跳过
        if not _gender_ok(me_q, (cand["onboarding"].get("questionnaire") or {}), me_intent):
            continue  # 恋爱模式：性别偏好不匹配

        score, reasons = matching.score_pair(
            me_dict,
            {"vector": cand["vector"], "meta": cand["meta"], **_signals(cand["user_id"])},
            mode=mode,
        )
        card = cand["public_card"]
        ob = cand["onboarding"]
        q = ob.get("questionnaire") or {}
        scored.append(
            {
                "user_id": cand["user_id"],
                "profile_id": cand["listing"].get("profile_id") or f"user-{cand['user_id']}",
                "score": score,
                "reasons": reasons,
                "friend_status": status,
                "intent": ob.get("intent"),
                "school": q.get("school"),
                "card": {
                    "name": card.get("name") or "Campus Twin",
                    "title": card.get("title") or "",
                    "body": card.get("body") or "",
                    "tags": card.get("tags") or [],
                    "initials": card.get("initials") or "DT",
                    "colors": card.get("colors") or ["#1772f6", "#6cb6ff"],
                    "avatar": card.get("avatar") or "",
                },
            }
        )

    scored.sort(key=lambda x: x["score"], reverse=True)
    total = len(scored)
    page = scored[offset : offset + limit]
    return {
        "ok": True,
        "mode": mode,
        "total": total,
        "matches": page,
    }


# ---------------- 知乎同好：同校同学 + 知乎上聊同样话题的作者 ----------------
def _split_words(text) -> list:
    return [w for w in re.split(r"[、,，;；/|·\s]+", str(text or "")) if 1 < len(w) <= 12]


def _topics_for(user_id: int, meta: dict) -> list:
    """What this person talks about: Zhihu import first, then interest queries, tags and answers."""
    out = []
    digest = ((meta or {}).get("zhihu") or {}).get("digest") or {}
    out += digest.get("topics") or []
    out += [q.get("q") for q in (zhihu_reco._user_state(user_id).get("interests") or {}).get("queries") or [] if q.get("q")]
    ob = (meta or {}).get("onboarding") or {}
    out += [str(t) for t in (ob.get("twinTags") or [])[:8]]
    q = ob.get("questionnaire") or {}
    for key in ("majorDirection", "selfWords", "interests"):
        out += _split_words(q.get(key))
    seen, topics = set(), []
    for t in out:
        t = str(t).strip()
        if t and t.lower() not in seen:
            seen.add(t.lower())
            topics.append(t)
    return topics[:12]


def _overlap(mine: list, theirs: list) -> list:
    shared = []
    for a in mine:
        for b in theirs:
            if a == b or (len(a) >= 2 and len(b) >= 2 and (a in b or b in a)):
                shared.append(a if len(a) <= len(b) else b)
                break
    return list(dict.fromkeys(shared))[:4]


def _school_of(meta: dict) -> str:
    q = ((meta or {}).get("onboarding") or {}).get("questionnaire") or {}
    return str(q.get("school") or "").strip()


def _same_school(a: str, b: str) -> bool:
    a, b = re.sub(r"\s+", "", a or ""), re.sub(r"\s+", "", b or "")
    return bool(a and b and (a == b or a in b or b in a))


def _zhihu_profile_url(meta: dict) -> str:
    z = (meta or {}).get("zhihu") or {}
    if z.get("show_profile") is False:
        return ""
    token = (z.get("user") or {}).get("url_token") or ""
    return f"https://www.zhihu.com/people/{quote(token)}" if token else ""


def _classmates(user, me_meta: dict, my_topics: list, limit: int = 4) -> list:
    my_school = _school_of(me_meta)
    rows = []
    for cand in crud.list_match_candidates(exclude_user_id=user.id):
        meta = cand["meta"] or {}
        their_topics = _topics_for(cand["user_id"], meta)
        shared = _overlap(my_topics, their_topics)
        same = _same_school(my_school, _school_of(meta))
        if not shared and not same:
            continue
        card = cand["public_card"] or {}
        rows.append({
            "score": len(shared) * 2 + (3 if same else 0) + (1 if meta.get("zhihu") else 0),
            "user_id": cand["user_id"],
            "profile_id": cand["listing"].get("profile_id") or f"user-{cand['user_id']}",
            "name": card.get("name") or "校园同学",
            "avatar": card.get("avatar") or "",
            "initials": card.get("initials") or "",
            "colors": card.get("colors") or [],
            "school": _school_of(meta),
            "same_school": same,
            "shared": shared,
            "zhihu_url": _zhihu_profile_url(meta),
            "zhihu_name": ((meta.get("zhihu") or {}).get("user") or {}).get("name") or "",
        })
    rows.sort(key=lambda r: r["score"], reverse=True)
    for r in rows:
        r.pop("score", None)
    return rows[:limit]


_ANON = {"", "知乎用户", "匿名用户"}


async def _zhihu_authors(topics: list, limit: int = 6) -> list:
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    if not secret or not topics:
        return []
    results = await asyncio.gather(*(zhihu_reco.search(t, secret) for t in topics[:3]), return_exceptions=True)
    authors = {}
    for topic, items in zip(topics[:3], results):
        if isinstance(items, Exception):
            continue
        for it in items:
            name = (it.get("author") or "").strip()
            if name in _ANON:
                continue
            a = authors.setdefault(name, {
                "name": name,
                "avatar": it.get("author_avatar") or "",
                "badge": it.get("author_badge") or "",
                "topic": topic,
                "votes": 0,
                "best": None,
            })
            a["votes"] += int(it.get("votes") or 0)
            if not a["best"] or (it.get("votes") or 0) > (a["best"].get("votes") or 0):
                a["best"] = {"title": it.get("title"), "url": it.get("url"), "votes": it.get("votes") or 0}
    # take turns across topics so one popular topic doesn't fill the whole row
    by_topic = {}
    for a in sorted(authors.values(), key=lambda a: a["votes"], reverse=True):
        by_topic.setdefault(a["topic"], []).append(a)
    ranked = []
    while len(ranked) < limit and any(by_topic.values()):
        for t in topics[:3]:
            if by_topic.get(t) and len(ranked) < limit:
                ranked.append(by_topic[t].pop(0))
    for a in ranked:
        # the search API has no profile link, so open Zhihu's people search for the name
        a["profile_url"] = f"https://www.zhihu.com/search?type=people&q={quote(a['name'])}"
    return ranked


@router.get("/zhihu-people")
async def zhihu_people(user_token: str = Query(...)):
    user, err = _require_user(user_token)
    if err:
        return err
    me = crud.get_user_profile(user.id)
    meta = (me.meta or {}) if me else {}
    zhihu_reco.ensure_interests(user.id)
    topics = _topics_for(user.id, meta)
    authors = await _zhihu_authors(topics)
    return {
        "ok": True,
        "topics": topics[:6],
        "classmates": _classmates(user, meta, topics),
        "authors": authors,
        "zhihu_linked": bool(meta.get("zhihu")),
    }
