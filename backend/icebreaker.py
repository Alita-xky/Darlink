"""Twin icebreaker ("分身破冰"): two students' twins talk first, then the humans get an opener.

Only public material is used for the other person: their published twin (the same persona strangers
chat with on the plaza) and their stances. One LLM call writes the whole exchange so it stays
coherent; results are cached per pair + topic for a day.
"""
import random
import re
import time
from typing import Dict, List, Optional, Tuple

import crud
import stances
from llm_light import llm as _llm, parse_json as _parse_json

_cache: Dict[Tuple[int, int, str], Tuple[float, dict]] = {}
CACHE_SECONDS = 24 * 3600


def _twin_name(user_id: int) -> str:
    data = crud.get_onboarding_profile_by_user_id(user_id) or {}
    ob = data.get("onboarding") or {}
    q = ob.get("questionnaire") or {}
    return (ob.get("twinName") or q.get("nickname") or "同学").strip()[:12]


def _persona(user_id: int, limit: int = 1500) -> str:
    from skill_loader import load_user_twin_skill
    from distillation import _format_onboarding_for_distillation

    text = load_user_twin_skill(user_id) or _format_onboarding_for_distillation(user_id) or ""
    text = re.sub(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", "", text)  # never pass emails along
    return text[:limit]


def _stance_map(user_id: int) -> Dict[str, dict]:
    return {s["topic_key"]: s for s in stances.user_stances(user_id, 50)}


def pick_topic(me: int, other: int) -> Optional[dict]:
    """Prefer a topic both answered differently, then both answered the same, then either answered."""
    mine, theirs = _stance_map(me), _stance_map(other)
    shared = [k for k in mine if k in theirs]
    differ = [k for k in shared if mine[k]["option_index"] != theirs[k]["option_index"]]
    for pool in (differ, shared, list(theirs), list(mine)):
        if pool:
            key = random.choice(pool[:6])
            topic = stances.get_topic(key)
            if topic:
                return {"topic": topic, "me": mine.get(key), "them": theirs.get(key)}
    return None


async def break_ice(me: int, other: int, lang: str = "zhHans") -> Optional[dict]:
    picked = pick_topic(me, other)
    topic_key = picked["topic"]["topic_key"] if picked else "free"
    hit = _cache.get((me, other, topic_key))
    if hit and time.time() - hit[0] < CACHE_SECONDS:
        return hit[1]

    a_name, b_name = _twin_name(me), _twin_name(other)
    if a_name == b_name:
        b_name = f"{b_name}（TA）"

    def stance_text(s):
        return f"立场：{s['stance']}" + (f"，理由：{s['reason']}" if s and s.get("reason") else "") if s else "立场：还没表态，按性格自然表达"

    if picked:
        topic_block = (f"话题：{picked['topic']['question']}\n背景：{picked['topic']['background']}\n"
                       f"{a_name}的{stance_text(picked['me'])}\n{b_name}的{stance_text(picked['them'])}\n")
    else:
        topic_block = "话题：从两人资料里找一个共同兴趣自然聊起。\n"
    prompt = (
        f"下面是两个大学生的 AI 分身。请写一段他们第一次见面的对话，帮两位真人破冰。\n\n"
        f"【A：{a_name}】\n{_persona(me)}\n\n【B：{b_name}】\n{_persona(other)}\n\n{topic_block}\n"
        "要求：\n"
        "1. 共 6 句，A、B 交替，A 先开口；每句不超过 45 字，口语、有个性，各自保持人设和立场；观点不同时可以友好地抬杠，"
        "要有一两个好笑或真诚的瞬间，最后一句留个钩子。\n"
        "2. 不要提真实姓名之外的个人信息，不要联系方式，不要说自己是 AI；年级、专业、经历都以资料为准，资料里没有的经历（比如没写考研就不提考研）不要编。\n"
        f"3. chemistry：一句话（不超过 30 字）概括两人的化学反应。\n"
        f"4. opener：给真人 {a_name} 的一句开场白建议（不超过 30 字），可以直接发给 {b_name}。\n"
        '只输出 JSON：{"dialogue":[{"s":"A","t":"..."}],"chemistry":"...","opener":"..."}'
    )
    try:
        data = _parse_json(await _llm("你是擅长写人物对话的编剧，只输出 JSON。", prompt, max_tokens=900))
    except Exception as exc:
        print(f"⚠ icebreaker failed: {type(exc).__name__}: {exc}")
        return None
    lines: List[dict] = []
    for row in data.get("dialogue") or []:
        speaker = "me" if str(row.get("s", "")).upper().startswith("A") else "them"
        text = re.sub(r"\s+", " ", str(row.get("t") or "")).strip()[:80]
        if text:
            lines.append({"from": speaker, "text": text})
    if len(lines) < 2:
        return None
    result = {
        "topic": (picked or {}).get("topic"),
        "names": {"me": a_name, "them": b_name},
        "stances": {"me": ((picked or {}).get("me") or {}).get("stance", ""), "them": ((picked or {}).get("them") or {}).get("stance", "")},
        "dialogue": lines[:8],
        "chemistry": str(data.get("chemistry") or "")[:40],
        "opener": str(data.get("opener") or "")[:40],
    }
    _cache[(me, other, topic_key)] = (time.time(), result)
    return result
