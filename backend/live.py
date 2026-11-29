"""Live opinion arena ("观点擂台") for on-stage demos.

The big screen shows a topic; people scan a QR code, make a 10-second twin (nickname + three vibe
picks), take a side, and their twin's one-line take floats onto the screen. The host then pairs
people with opposite sides, their twins debate, and the audience votes.

Everything is in memory: live guests are ephemeral and never written to the user database.
"""
import asyncio
import random
import re
import secrets
import time
from typing import Dict, List, Optional

import stances
from zhihu_reco import _llm, _parse_json

ROOMS: Dict[str, dict] = {}
MAX_TAKES = 120
_llm_slots: Optional[asyncio.Semaphore] = None

VIBES = {
    "mind": ["理性派", "感性派"],
    "tone": ["吐槽役", "暖心型"],
    "energy": ["i 人", "e 人"],
}

FALLBACK_TOPICS = [
    {"question": "早八和晚课，你更恨哪个？", "background": "两种课表，两种痛苦。", "options": ["早八", "晚课", "都还好"]},
    {"question": "朋友圈该不该屏蔽父母？", "background": "成年人的边界感话题。", "options": ["该屏蔽", "不该", "分组可见"]},
    {"question": "AI 写的情书算真心吗？", "background": "越来越多人用 AI 帮忙表达。", "options": ["算", "不算", "看改了多少"]},
    {"question": "室友半夜打游戏，你会直说吗？", "background": "宿舍关系经典难题。", "options": ["直接说", "忍着", "旁敲侧击"]},
]


def _slots() -> asyncio.Semaphore:
    global _llm_slots
    if _llm_slots is None:
        _llm_slots = asyncio.Semaphore(6)
    return _llm_slots


def _clean(text, limit):
    return re.sub(r"\s+", " ", str(text or "")).strip()[:limit]


def create_room() -> dict:
    code = f"{random.randint(1000, 9999)}"
    while code in ROOMS:
        code = f"{random.randint(1000, 9999)}"
    room = {
        "code": code, "host_key": secrets.token_urlsafe(9), "created": time.time(),
        "phase": "lobby", "topic": None, "topic_no": 0, "guests": {}, "answers": {}, "takes": [],
        "pairs": [], "votes": {}, "used_topics": [],
    }
    ROOMS[code] = room
    for old in [c for c, r in ROOMS.items() if time.time() - r["created"] > 12 * 3600]:
        ROOMS.pop(old, None)
    return room


def get_room(code: str) -> Optional[dict]:
    return ROOMS.get((code or "").strip())


def join(room: dict, nickname: str, vibes: List[str]) -> dict:
    guest_id = secrets.token_urlsafe(10)
    allowed = {v for pair in VIBES.values() for v in pair}
    room["guests"][guest_id] = {
        "id": guest_id, "name": _clean(nickname, 12) or f"同学{len(room['guests']) + 1}",
        "vibes": [v for v in vibes if v in allowed][:3], "joined": time.time(),
    }
    return room["guests"][guest_id]


async def next_topic(room: dict, feed_items: List[dict]) -> dict:
    topic = None
    for item in feed_items[:16]:
        card = await stances.make_card(item)
        if card and card["topic_key"] not in room["used_topics"]:
            topic = card
            break
    if not topic:
        unused = [t for t in FALLBACK_TOPICS if t["question"] not in room["used_topics"]] or FALLBACK_TOPICS
        base = random.choice(unused)
        topic = {**base, "topic_key": base["question"]}
    room["used_topics"].append(topic["topic_key"])
    room.update(topic=topic, topic_no=room["topic_no"] + 1, phase="vote", answers={}, takes=[], pairs=[], votes={})
    return topic


async def _guest_take(room: dict, guest: dict, option: str, reason: str) -> str:
    topic = room["topic"]
    prompt = (
        f"你是大学生「{guest['name']}」的 AI 分身，性格标签：{'、'.join(guest['vibes']) or '随性'}。\n"
        f"话题：{topic['question']}\n你的立场：{option}" + (f"；本人的理由：{reason}" if reason else "") + "\n"
        "用第一人称写一句现场发言，不超过 28 个字，要有个性、带点幽默，符合性格标签，不要引号、不要 emoji 以外的符号堆砌。"
    )
    async with _slots():
        try:
            return _clean(await _llm("你是会说话的大学生分身。只输出那一句话。", prompt, max_tokens=80), 40).strip("“”\"")
        except Exception:
            return reason or f"我站「{option}」，理由下次再说。"


async def answer(room: dict, guest_id: str, option_index: int, reason: str) -> Optional[dict]:
    guest = room["guests"].get(guest_id)
    topic = room["topic"]
    if not guest or not topic or room["phase"] != "vote" or not (0 <= option_index < len(topic["options"])):
        return None
    if guest_id in room["answers"]:
        return room["answers"][guest_id]
    reason = _clean(reason, 60)
    entry = {"guest_id": guest_id, "name": guest["name"], "option": option_index, "reason": reason, "text": "", "at": time.time()}
    room["answers"][guest_id] = entry
    entry["text"] = await _guest_take(room, guest, topic["options"][option_index], reason)
    room["takes"] = (room["takes"] + [entry])[-MAX_TAKES:]
    return entry


async def _debate(room: dict, a: dict, b: dict) -> List[dict]:
    topic = room["topic"]
    ga, gb = room["guests"][a["guest_id"]], room["guests"][b["guest_id"]]
    prompt = (
        f"话题：{topic['question']}\n"
        f"A「{ga['name']}」（{'、'.join(ga['vibes'])}）立场：{topic['options'][a['option']]}；刚才说：{a['text']}\n"
        f"B「{gb['name']}」（{'、'.join(gb['vibes'])}）立场：{topic['options'][b['option']]}；刚才说：{b['text']}\n"
        "写一段两人分身的现场辩论，共 4 句，A、B 交替，A 先说；每句不超过 30 字，针锋相对但友好、好笑，符合各自性格标签；"
        '最后一句要有梗。只输出 JSON：{"lines":[{"s":"A","t":"..."}]}'
    )
    async with _slots():
        try:
            data = _parse_json(await _llm("你是综艺辩论节目的编剧，只输出 JSON。", prompt, max_tokens=400))
            out = []
            for row in data.get("lines") or []:
                side = "a" if str(row.get("s", "")).upper().startswith("A") else "b"
                text = _clean(row.get("t"), 50)
                if text:
                    out.append({"side": side, "text": text})
            return out[:6]
        except Exception:
            return [{"side": "a", "text": a["text"]}, {"side": "b", "text": b["text"]}]


async def make_pairs(room: dict, max_pairs: int = 3) -> List[dict]:
    takes = [t for t in room["answers"].values() if t["text"]]
    by_side: Dict[int, List[dict]] = {}
    for t in sorted(takes, key=lambda x: (-len(x["reason"]), x["at"])):
        by_side.setdefault(t["option"], []).append(t)
    sides = sorted(by_side, key=lambda k: -len(by_side[k]))
    pairs = []
    while len(pairs) < max_pairs and len([s for s in sides if by_side[s]]) >= 2:
        s1, s2 = [s for s in sides if by_side[s]][:2]
        pairs.append((by_side[s1].pop(0), by_side[s2].pop(0)))
    debates = await asyncio.gather(*(_debate(room, a, b) for a, b in pairs))
    room["pairs"] = [
        {"a": {"name": a["name"], "option": a["option"], "guest_id": a["guest_id"]},
         "b": {"name": b["name"], "option": b["option"], "guest_id": b["guest_id"]},
         "lines": lines}
        for (a, b), lines in zip(pairs, debates)
    ]
    room["phase"] = "debate" if room["pairs"] else room["phase"]
    room["votes"] = {}
    return room["pairs"]


def vote(room: dict, guest_id: str, pair_index: int) -> bool:
    if room["phase"] != "debate" or guest_id not in room["guests"] or not (0 <= pair_index < len(room["pairs"])):
        return False
    room["votes"][guest_id] = pair_index
    return True


def public_state(room: dict, guest_id: str = "") -> dict:
    topic = room["topic"]
    counts = [0] * len(topic["options"]) if topic else []
    for entry in room["answers"].values():
        counts[entry["option"]] += 1
    total = sum(counts)
    vote_counts = [0] * len(room["pairs"])
    for idx in room["votes"].values():
        vote_counts[idx] += 1
    me = room["answers"].get(guest_id) if guest_id else None
    return {
        "ok": True, "room": room["code"], "phase": room["phase"], "topic_no": room["topic_no"],
        "guests": len(room["guests"]),
        "topic": {k: topic.get(k) for k in ("question", "background", "options")} if topic else None,
        "counts": counts, "total": total,
        "pcts": [round(100 * c / total) if total else 0 for c in counts],
        "takes": [{"name": t["name"], "option": t["option"], "text": t["text"]} for t in room["takes"][-40:]],
        "pairs": [{"a": {"name": p["a"]["name"], "option": p["a"]["option"]}, "b": {"name": p["b"]["name"], "option": p["b"]["option"]},
                   "lines": p["lines"]} for p in room["pairs"]],
        "votes": vote_counts,
        "me": ({"option": me["option"], "text": me["text"]} if me else None),
        "my_vote": room["votes"].get(guest_id) if guest_id else None,
        "vibes": VIBES,
    }
