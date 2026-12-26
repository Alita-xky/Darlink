"""Stance cards ("表态卡"): quick opinions on campus topics, used to distil a user's twin.

Flow: a topic from the built-in campus list (CAMPUS_TOPICS, seeded into stance_topics on first
use) -> the user picks one of 2-3 short stances and may add a sentence why -> the stance is
stored, shown back as "how everyone voted", fed into distillation, and added to the twin's
persona as an opinion profile so the twin argues the way its owner does.
make_card() can still turn any other topic into a card with one LLM call (cached per topic).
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

# Built-in campus topics: neutral, light, with genuinely different stances.
CAMPUS_TOPICS = [
    ("早八和晚课，你更恨哪个？", "两种课表，两种痛苦。", ["早八", "晚课", "都还好"]),
    ("朋友圈该不该屏蔽父母？", "成年人的边界感话题。", ["该屏蔽", "不该", "分组可见"]),
    ("AI 写的情书算真心吗？", "越来越多人用 AI 帮忙表达。", ["算", "不算", "看改了多少"]),
    ("室友半夜打游戏，你会直说吗？", "宿舍关系经典难题。", ["直接说", "忍着", "旁敲侧击"]),
    ("期末周通宵复习值得吗？", "熬一夜换几分，还是好好睡觉？", ["值得", "不值得", "看科目"]),
    ("大学期间该不该谈恋爱？", "有人说是必修课，有人说耽误事。", ["该", "随缘", "不该"]),
    ("小组作业有人划水，你会举报吗？", "分数一样，付出不一样。", ["会", "不会", "先私下说"]),
    ("考研还是直接工作？", "毕业路口的老问题。", ["考研", "工作", "出国"]),
    ("用 AI 写作业算作弊吗？", "工具和代写的界线在哪里。", ["算", "不算", "看怎么用"]),
    ("食堂和外卖，你更常吃哪个？", "便宜方便和好吃之间的选择。", ["食堂", "外卖", "自己做"]),
    ("宿舍该不该定熄灯时间？", "作息不同的人住在一起。", ["该", "不该", "商量着来"]),
    ("社团该不该占用周末？", "热爱和休息怎么平衡。", ["该", "不该", "偶尔可以"]),
    ("和室友成为好朋友重要吗？", "住在一起的人，一定要很熟吗？", ["很重要", "相处融洽就行", "无所谓"]),
    ("上课坐第一排是好习惯吗？", "前排听得清，后排更自在。", ["是", "不是", "看课"]),
    ("大学该不该刷绩点？", "绩点决定保研和出路，也挤占别的事。", ["该", "不该", "够用就行"]),
    ("暑假实习还是去旅行？", "简历和见识，先要哪个。", ["实习", "旅行", "都要"]),
    ("网课比线下课效率高吗？", "能回放，也容易走神。", ["高", "低", "差不多"]),
    ("恋爱中该不该查对方手机？", "信任和安全感的边界。", ["不该", "可以", "双方同意就行"]),
    ("一个人吃饭会尴尬吗？", "食堂里独自吃饭的人越来越多。", ["不会", "会", "看场合"]),
    ("周末宅宿舍算浪费时间吗？", "休息也是一种安排。", ["算", "不算", "看在干嘛"]),
    ("早起打卡真的有用吗？", "自律打卡的热潮。", ["有用", "没用", "因人而异"]),
    ("毕业旅行该和谁去？", "最后一个长假，留给谁。", ["室友", "对象", "自己"]),
    ("选课看兴趣还是看给分？", "学到东西和拿到高分。", ["兴趣", "给分", "都看"]),
    ("学生该不该做副业赚钱？", "早点独立，还是专心学业。", ["该", "不该", "不影响学习就行"]),
    ("图书馆占座合理吗？", "一本书占一天的位置。", ["合理", "不合理", "短时间可以"]),
    ("社交软件上认识的朋友靠谱吗？", "线上开始的友情和缘分。", ["靠谱", "不靠谱", "看人"]),
    ("考证越多越好吗？", "证书是敲门砖还是安慰剂。", ["是", "不是", "考有用的"]),
    ("宿舍里该不该 AA 买零食？", "一起吃的东西，钱怎么算。", ["该", "不用", "轮流请"]),
    ("学生会值得加入吗？", "锻炼能力，还是消耗时间。", ["值得", "不值得", "看部门"]),
    ("异地恋能坚持下来吗？", "毕业季常见的考验。", ["能", "很难", "看两个人"]),
    ("i 人和 e 人，谁更适合当组长？", "安静的人和外向的人带队方式不同。", ["i 人", "e 人", "看能力"]),
    ("考前临时抱佛脚有用吗？", "最后一晚的冲刺。", ["有用", "没用", "看基础"]),
    ("大学交朋友，宁缺毋滥吗？", "朋友少而精，还是多认识人。", ["宁缺毋滥", "多认识", "顺其自然"]),
    ("拍照打卡式旅行有意义吗？", "到此一游，还是慢慢体验。", ["有意义", "没意义", "开心就好"]),
    ("早恋晚恋，哪个更好？", "感情经验和成熟度。", ["早点好", "晚点好", "没有标准"]),
    ("宿舍可以养宠物吗？", "治愈和麻烦并存。", ["可以", "不可以", "小宠物可以"]),
]


def campus_topic_key(question: str) -> str:
    return "camp-" + hashlib.md5(question.encode("utf-8")).hexdigest()[:14]


_campus_seeded = False


def seed_campus_topics() -> None:
    """Make sure every built-in campus topic exists in stance_topics (cheap after the first call)."""
    global _campus_seeded
    if _campus_seeded:
        return
    db = SessionLocal()
    try:
        have = {r[0] for r in db.query(StanceTopic.topic_key).filter(StanceTopic.topic_key.like("camp-%")).all()}
        for question, background, options in CAMPUS_TOPICS:
            key = campus_topic_key(question)
            if key not in have:
                db.add(StanceTopic(topic_key=key, question=question, background=background, options=list(options),
                                   category="校园生活", source_title="", source_url="", debatable=True))
        db.commit()
        _campus_seeded = True
    except Exception:
        db.rollback()
    finally:
        db.close()


def campus_cards() -> List[dict]:
    seed_campus_topics()
    return [{"topic_key": campus_topic_key(q), "question": q, "background": b, "options": list(o),
             "category": "校园生活", "source_title": "", "source_url": ""} for q, b, o in CAMPUS_TOPICS]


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

    from llm_light import llm as _llm, parse_json as _parse_json

    prompt = (
        "把下面这个热门话题改写成一张给大学生的「表态卡」。\n"
        "要求：\n"
        "1. debatable：这个话题是否有不同观点、适合大学生轻松表态（涉及伤亡、灾难、违法犯罪、政治冲突的一律 false）。\n"
        "2. question：一句中立、口语化、有趣的问题（不超过 26 个字），不要提网站或平台名。\n"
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


def next_card(user_id: Optional[int], skip: set) -> Optional[dict]:
    """A random unanswered campus topic (skipped ones come back only when nothing else is left)."""
    import random

    answered = answered_keys(user_id) if user_id else set()
    cards = [c for c in campus_cards() if c["topic_key"] not in answered]
    fresh = [c for c in cards if c["topic_key"] not in skip]
    pool = fresh or cards
    return random.choice(pool) if pool else None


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
