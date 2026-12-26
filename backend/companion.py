"""Companion helpers for Xiaoda: a proactive opener and real classmates to recommend.

- opener(): when the chat opens, Xiaoda speaks first, picking up the user's latest stance, their
  interests or what they talked about last time.
- people_prompt(): the user's top plaza matches, so Xiaoda can name real classmates.
"""
import re
from typing import Dict, List, Optional


async def opener(user_id: int, recent: List[Dict], lang: str = "zhHans") -> Optional[str]:
    import interests as interest_profiles
    import stances
    from llm_light import llm as _llm

    bits = []
    mine = stances.user_stances(user_id, 3)
    if mine:
        s = mine[0]
        bits.append(f"TA 最近在「{s['question']}」上表态：{s['stance']}" + (f"，理由：{s['reason']}" if s["reason"] else ""))
    queries = interest_profiles.user_interests(user_id).get("queries") or []
    if queries:
        bits.append("TA 的兴趣：" + "、".join(q["q"] for q in queries[:4]))
    nudge = None
    try:  # a buddy post that fits this user: Xiaoda brings it up first
        import tongpin
        found = tongpin.buddy_nudges(user_id, 1)["items"]
        nudge = found[0] if found else None
    except Exception:
        nudge = None
    if nudge:
        bits.insert(0, f"校园里有个和 TA 对得上的找搭子帖：{nudge['author']} 发起「{nudge['title']}」（{nudge['activity'] or ''}"
                       + (f"，{nudge['when']}" if nudge.get("when") else "") + f"），{nudge['reason']}，还差 {nudge['left']} 人。")
    last = [m for m in (recent or []) if m.get("content")][-4:]
    if last:
        bits.append("上次聊到：" + " / ".join(f"{m.get('role')}: {str(m['content'])[:40]}" for m in last))
    if not bits:
        return None
    prompt = (
        "你是小搭，一个温暖、有点俏皮的校园 AI 伙伴。用户刚打开和你的聊天。根据下面的信息主动开个头：\n"
        + "\n".join(f"- {b}" for b in bits)
        + "\n要求：一到两句，不超过 50 字；如果有找搭子帖，优先自然地提一句并问 TA 要不要去看看（帖子在社区「校园」里）；否则像老朋友一样自然接上次的话题或 TA 的表态/兴趣，抛一个具体的小问题；"
        "不要说「欢迎回来」这种客套，不要提网站名。只输出这句话。"
    )
    try:
        return re.sub(r"\s+", " ", (await _llm("只输出小搭要说的话。", prompt, max_tokens=120))).strip().strip("“”\"")[:80]
    except Exception:
        return None


_PEOPLE = __import__("re").compile(r"找谁|认识|搭子|朋友|同学|推荐.{0,6}(人|谁)|聊聊|社交|脱单|对象|队友")


def wants_people(text: str) -> bool:
    return bool(_PEOPLE.search(text or ""))


async def people_prompt(user_token: str, limit: int = 6) -> str:
    """Top plaza matches for this user, so Xiaoda can name real classmates instead of giving generic advice."""
    try:
        from routes.matching import get_matches

        res = await get_matches(user_token=user_token, mode="similar", limit=limit, offset=0)
    except Exception:
        return ""
    rows = (res or {}).get("matches") or []
    if not rows:
        return ""
    import crud

    lines = []
    for m in rows:
        card = m.get("card") or {}
        q = ((crud.get_onboarding_profile_by_user_id(m.get("user_id")) or {}).get("onboarding") or {}).get("questionnaire") or {}
        major = " ".join(x for x in (q.get("majorDirection"), q.get("grade")) if x)
        tags = "、".join(str(t) for t in (card.get("tags") or [])[:4] if not str(t).isascii())
        why = "、".join(r.split(":", 1)[1] for r in (m.get("reasons") or []) if r.startswith("shared_tags:")) or "、".join((card.get("tags") or [])[:3])
        lines.append(f"- {card.get('name', '')}（{m.get('school') or ''} {major}，{card.get('title', '')}；标签：{tags}）" + (f"；和 TA 的共同点：{why}" if why else ""))
    return ("\n\n平台上和 TA 最合拍的同学（问到该找谁时，按用户这次说的需求挑最相关的一两位具体推荐并说明理由；提醒可以去发现页的分身广场点开 TA 的卡片，"
            "先和 TA 的分身聊聊；不要编造名单外的人）：\n" + "\n".join(lines))
