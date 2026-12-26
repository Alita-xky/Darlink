"""Interest profile per user, used by matching v2 (category overlap) and Xiaoda's opener.

One LLM call turns the user's own profile (questionnaire, twin tags, cards, path answers, recent
community posts) into 4-6 interest keywords with weights plus interest strengths per category.
Recomputed only when those inputs change, at most once a day per user.

State lives in data/interest_state.json (interest profiles only; no emails or tokens).
"""
import asyncio
import hashlib
import json
import os
import re
import time
from pathlib import Path
from typing import Dict, List

from llm_light import llm, parse_json

CATEGORIES = [
    "学业考研", "求职实习", "AI与编程", "科技数码", "校园生活", "情感关系", "社交人际", "心理成长",
    "运动健身", "美食探店", "旅行户外", "影视综艺", "音乐艺术", "游戏动漫", "时尚美妆", "财经消费",
    "社会热点", "其他",
]
_CATEGORY_SET = set(CATEGORIES)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
STATE_PATH = DATA_DIR / "interest_state.json"
_OLD_STATE_PATH = DATA_DIR / "zhihu_reco_state.json"  # where these profiles lived before

_state: Dict = {}
_state_loaded = False
_building: Dict[int, asyncio.Task] = {}


def _load_state() -> Dict:
    global _state, _state_loaded
    if not _state_loaded:
        try:
            _state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            _state = {}
            try:  # carry the interest profiles over from the old state file, nothing else
                old = json.loads(_OLD_STATE_PATH.read_text(encoding="utf-8"))
                for uid, row in (old.get("users") or {}).items():
                    if isinstance(row, dict) and row.get("interests"):
                        _state.setdefault("users", {})[uid] = {
                            "interests": row["interests"],
                            "input_hash": row.get("input_hash", ""),
                            "built_at": row.get("built_at", 0),
                        }
            except (OSError, ValueError):
                pass
        _state.setdefault("users", {})
        _state_loaded = True
    return _state


def _save_state() -> None:
    state = _load_state()
    tmp = STATE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, STATE_PATH)


def _user_state(user_id: int) -> Dict:
    users = _load_state()["users"]
    return users.setdefault(str(user_id), {"interests": None, "input_hash": ""})


def user_interests(user_id: int) -> Dict:
    """The stored profile ({"queries": [...], "categories": {...}}), or {} while none is built."""
    return _user_state(user_id).get("interests") or {}


def _clip01(value) -> float:
    try:
        return max(0.0, min(1.0, float(value)))
    except (TypeError, ValueError):
        return 0.0


def _profile_text(user_id: int) -> str:
    import crud
    from user_skill_builder import public_questionnaire

    data = crud.get_onboarding_profile_by_user_id(user_id) or {}
    ob = data.get("onboarding") or {}
    q = public_questionnaire(ob.get("questionnaire") or {})
    keep = ["school", "grade", "majorDirection", "goal", "interests", "selfWords", "chatStyle", "socialActivities",
            "studyExpectation", "personality", "mbti", "catchphrase", "selfDescriptor"]
    parts = [f"{k}: {q[k]}" for k in keep if q.get(k)]
    if ob.get("intent"):
        parts.append(f"intent: {ob.get('intent')}")
    if ob.get("twinTags"):
        parts.append("tags: " + "、".join(str(t) for t in ob.get("twinTags")[:10]))
    for card in (ob.get("cards") or [])[:3]:
        if isinstance(card, dict):
            parts.append(f"card: {card.get('title', '')} {' '.join(card.get('tags') or [])}")
    for path, answers in (data.get("path_onboarding") or {}).items():
        if isinstance(answers, dict):
            flat = "；".join(f"{v}" for v in list(public_questionnaire(answers).values())[:8] if isinstance(v, (str, int)))
            if flat:
                parts.append(f"{path}: {flat[:200]}")
    parts.extend(f"post: {body[:120]}" for body in _recent_posts(user_id))
    text = "\n".join(parts)
    text = re.sub(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", "", text)  # never send emails along
    return text[:2500]


def _recent_posts(user_id: int) -> List[str]:
    from db import SessionLocal
    from models import CommunityPost

    db = SessionLocal()
    try:
        rows = (
            db.query(CommunityPost.body)
            .filter(CommunityPost.user_id == user_id, CommunityPost.source == "user")
            .order_by(CommunityPost.created_at.desc())
            .limit(5)
            .all()
        )
        return [r[0] for r in rows if r[0]]
    finally:
        db.close()


def _fallback_interests(text: str) -> Dict:
    words = []
    for key in ("majorDirection", "interests", "tags", "goal"):
        match = re.search(rf"{key}: ([^\n]+)", text)
        if match:
            words.extend(w for w in re.split(r"[、,，;；/\s]+", match.group(1)) if 1 < len(w) <= 10)
    queries = [{"q": w, "w": 0.7, "category": "其他"} for w in dict.fromkeys(words)][:5]
    return {"queries": queries, "categories": {"校园生活": 0.5}}


async def _build_interests(user_id: int) -> None:
    text = _profile_text(user_id)
    state = _user_state(user_id)
    digest = hashlib.sha1(text.encode("utf-8")).hexdigest()
    if state.get("interests") and state.get("input_hash") == digest:
        state["built_at"] = int(time.time())
        return
    prompt = (
        "根据这位大学生在校园社交平台上的资料，总结他的兴趣关键词，用来给他找聊得来的同学。\n"
        "要求：4 到 6 个，每个 2 到 10 个字，具体（例如“计算机考研经验”“城市徒步路线”“INFP 社交”），"
        "覆盖他的学习方向、爱好和社交需求；不要包含学校名、人名或联系方式。\n"
        "每个关键词给权重 w（0 到 1）和类别 category；再给出他对各类别的兴趣强度（只列大于 0 的）。\n"
        "类别只能从这些里选：" + "、".join(CATEGORIES) + "。\n"
        '只输出 JSON：{"queries":[{"q":"...","w":0.9,"category":"..."}],"categories":{"学业考研":0.8}}\n\n'
        "资料：\n" + (text or "（资料很少）")
    )
    try:
        data = parse_json(await llm("你是兴趣建模助手，只输出 JSON。", prompt))
        queries = []
        for row in data.get("queries") or []:
            q = re.sub(r"\s+", " ", str(row.get("q") or "")).strip()[:20]
            if q:
                cat = row.get("category") if row.get("category") in _CATEGORY_SET else "其他"
                queries.append({"q": q, "w": _clip01(row.get("w") or 0.7), "category": cat})
        cats = {k: _clip01(v) for k, v in (data.get("categories") or {}).items() if k in _CATEGORY_SET}
        interests = {"queries": queries[:6], "categories": cats}
        if not queries:
            raise ValueError("no queries")
    except Exception as exc:
        print(f"⚠ interests via rules for user {user_id}: {type(exc).__name__}: {exc}")
        interests = _fallback_interests(text)
    state.update(interests=interests, input_hash=digest, built_at=int(time.time()))
    _save_state()


def ensure_interests(user_id: int) -> bool:
    """True when an interest profile is ready; otherwise starts building it in the background."""
    state = _user_state(user_id)
    if state.get("interests") and time.time() - state.get("built_at", 0) < 24 * 3600:
        return True
    task = _building.get(user_id)
    if task is None or task.done():
        try:
            _building[user_id] = asyncio.get_running_loop().create_task(_build_interests(user_id))
        except RuntimeError:  # no running loop (called from sync code outside a request)
            pass
    return bool(state.get("interests"))
