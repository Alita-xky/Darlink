"""用户↔用户匹配路由。

GET /api/matching/matches — 基于数字人画像返回当前用户的排序候选列表。
"""

import crud
import matching
import stances
import interests
from fastapi import APIRouter, Query


def _signals(user_id, build: bool = False):
    """Interest categories and stances used by matching v2 (both optional)."""
    if build:  # only for the person asking; candidates use what is already stored
        interests.ensure_interests(user_id)
    profile = interests.user_interests(user_id)
    return {
        "categories": profile.get("categories") or {},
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

    me_dict = {"vector": me.vector, "meta": me.meta or {}, **_signals(user.id, build=True)}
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
                    "colors": card.get("colors") or ["#6f5092", "#fcaad6"],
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
