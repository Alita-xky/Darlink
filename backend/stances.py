"""Stance cards ("表态卡"): quick opinions on trending topics, used to distil a user's twin.

Flow: a trending / interest topic -> one LLM call turns it into a neutral question with 2-3 short
stance options (cached per topic) -> the user picks one and may add a sentence why -> the stance
is stored, shown back as "how everyone voted", fed into distillation, and added to the twin's
persona as an opinion profile so the twin argues the way its owner does.
"""
import asyncio
import hashlib
import json
import re
from collections import Counter
from datetime import datetime
from typing import Dict, List, Optional

from db import SessionLocal
from models import StanceTopic, UserStance

MAX_OPTIONS = 3
_making: Dict[str, asyncio.Task] = {}


def topic_key_for(url: str, title: str) -> str:
    return hashlib.sha1((url or title).encode("utf-8")).hexdigest()[:16]


def _clean(text, limit):
    return re.sub(r"\s+", " ", str(text or "")).strip()[:limit]


def _topic_dict(t: StanceTopic) -> dict:
    return {
        "topic_key": t.topic_key,
        "question": t.question,
        "background": t.background or "",
        "options": list(t.options or []),
        "category": t.category or "",
        "source_title": t.source_title or "",
        "source_url": t.source_url or "",
    }


def get_topic(topic_key: str) -> Optional[dict]:
    db = SessionLocal()
    try:
        t = db.query(StanceTopic).filter_by(topic_key=topic_key).first()
        return _topic_dict(t) if t and t.debatable else None
    finally:
        db.close()


async def make_card(item: dict) -> Optional[dict]:
    """Turn a feed item into a stance card (cached; non-debatable topics are remembered as such)."""
    key = topic_key_for(item.get("url", ""), item.get("title", ""))
    db = SessionLocal()
    try:
        existing = db.query(StanceTopic).filter_by(topic_key=key).first()
        if existing:
            return _topic_dict(existing) if existing.debatable else None
    finally:
        db.close()

    from zhihu_reco import _llm, _parse_json  # same direct Doubao call as the recommender

    prompt = (
        "把下面这个热门话题改写成一张给大学生的「表态卡」。\n"
        "要求：\n"
        "1. debatable：这个话题是否有不同观点、适合大学生轻松表态（涉及伤亡、灾难、违法犯罪、政治冲突的一律 false）。\n"
        "2. question：一句中立、口语化、有趣的问题（不超过 26 个字），不要带「知乎」字样。\n"
        "3. background：一两句中立背景（不超过 60 个字）。\n"
        "4. options：2 到 3 个立场选项，每个不超过 10 个字，必须代表不同甚至相反的立场（比如支持/反对/看情况），不能两个是同一个意思，不要「其他」。\n"
        '只输出 JSON：{"debatable":true,"question":"...","background":"...","options":["...","..."]}\n\n'
        f"话题：{item.get('title', '')}\n摘要：{item.get('summary', '')[:120]}"
    )
    try:
        data = _parse_json(await _llm("你是校园社交产品的内容编辑，只输出 JSON。", prompt, max_tokens=400))
    except Exception as exc:
        print(f"⚠ stance card failed: {type(exc).__name__}: {exc}")
        return None
    options = [_clean(o, 12) for o in (data.get("options") or []) if _clean(o, 12)][:MAX_OPTIONS]
    debatable = bool(data.get("debatable")) and len(options) >= 2 and bool(_clean(data.get("question"), 40))
    db = SessionLocal()
    try:
        topic = StanceTopic(
            topic_key=key,
            question=_clean(data.get("question"), 40) or _clean(item.get("title"), 40),
            background=_clean(data.get("background"), 90),
            options=options,
            category=_clean(item.get("category"), 16),
            source_title=_clean(item.get("title"), 120),
            source_url=_clean(item.get("url"), 400),
            debatable=debatable,
        )
        db.add(topic)
        try:
            db.commit()
        except Exception:  # created concurrently
            db.rollback()
            topic = db.query(StanceTopic).filter_by(topic_key=key).first()
        return _topic_dict(topic) if topic and topic.debatable else None
    finally:
        db.close()


def answered_keys(user_id: int) -> set:
    db = SessionLocal()
    try:
        return {r[0] for r in db.query(UserStance.topic_key).filter_by(user_id=user_id).all()}
    finally:
        db.close()


async def next_card(user_id: Optional[int], feed_items: List[dict], skip: set) -> Optional[dict]:
    """First debatable, unanswered topic from the user's own ranked feed."""
    done = (answered_keys(user_id) if user_id else set()) | skip
    for item in feed_items[:14]:
        key = topic_key_for(item.get("url", ""), item.get("title", ""))
        if key in done:
            continue
        card = await make_card(item)
        if card:
            return card
    return None


def distribution(topic_key: str, options: List[str]) -> dict:
    db = SessionLocal()
    try:
        rows = db.query(UserStance.option_index).filter_by(topic_key=topic_key).all()
    finally:
        db.close()
    counts = Counter(r[0] for r in rows)
    total = sum(counts.values())
    return {
        "total": total,
        "options": [
            {"label": label, "count": counts.get(i, 0), "pct": round(100 * counts.get(i, 0) / total) if total else 0}
            for i, label in enumerate(options)
        ],
    }


def save_answer(user_id: int, topic_key: str, option_index: int, reason: str) -> Optional[dict]:
    topic = get_topic(topic_key)
    if not topic or not (0 <= option_index < len(topic["options"])):
        return None
    db = SessionLocal()
    try:
        row = db.query(UserStance).filter_by(user_id=user_id, topic_key=topic_key).first()
        if row:
            row.option_index = option_index
            row.reason = _clean(reason, 140)
            row.created_at = datetime.utcnow()
        else:
            db.add(UserStance(user_id=user_id, topic_key=topic_key, option_index=option_index,
                              reason=_clean(reason, 140)))
        db.commit()
    finally:
        db.close()
    return {"topic": topic, **distribution(topic_key, topic["options"])}


def user_stances(user_id: int, limit: int = 12) -> List[dict]:
    db = SessionLocal()
    try:
        rows = (
            db.query(UserStance, StanceTopic)
            .join(StanceTopic, StanceTopic.topic_key == UserStance.topic_key)
            .filter(UserStance.user_id == user_id)
            .order_by(UserStance.created_at.desc())
            .limit(limit)
            .all()
        )
        out = []
        for stance, topic in rows:
            options = list(topic.options or [])
            label = options[stance.option_index] if 0 <= stance.option_index < len(options) else ""
            out.append({"topic_key": topic.topic_key, "question": topic.question, "stance": label,
                        "option_index": stance.option_index, "reason": stance.reason or "",
                        "category": topic.category or "", "at": stance.created_at.isoformat() if stance.created_at else ""})
        return out
    finally:
        db.close()


def stance_lines(user_id: int, limit: int = 8) -> List[str]:
    lines = []
    for s in user_stances(user_id, limit):
        line = f"「{s['question']}」→ {s['stance']}"
        if s["reason"]:
            line += f"（理由：{s['reason']}）"
        lines.append(line)
    return lines


def persona_block(user_id: int) -> str:
    """Opinion profile appended to the twin's system prompt."""
    lines = stance_lines(user_id)
    if not lines:
        return ""
    return (
        "\n\n## 本人的真实观点（来自本人表态，聊到相关话题时立场必须一致，可以用自己的话表达，不要逐字复述）\n"
        + "\n".join(f"- {line}" for line in lines)
        + "\n"
    )
