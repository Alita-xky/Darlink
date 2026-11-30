import asyncio
import os
import re

import community_store
from routes.contextual_chat import (
    ContextualChatReq,
    _build_system_prompt,
    _build_user_prompt,
    _call_llm_with_retry,
)


def _clean_reply(text: str, limit: int = 180) -> str:
    value = " ".join(str(text or "").strip().split())
    if len(value) > limit:
        value = value[:limit].rstrip("，。,.!！?？ ") + "..."
    return value


def _user_twin_fallback(author: dict, mode: str = "post") -> str:
    name = str(author.get("name") or "我的数字人").strip()
    if mode == "reply":
        return f"我是{name}，我先接住这个问题：我觉得可以从一个很小的真实感受开始说，不用一下子讲得很完整。"
    return f"我是{name}。今天想在社区里问问大家：最近有没有一个你正在学习、尝试或想找人一起做的小目标？也许我们可以从这里连接起来。"


async def generate_user_twin_community_post(author: dict, seed: str = "", tags: list[str] | None = None) -> str:
    name = str(author.get("name") or "我的数字人").strip()
    title = str(author.get("title") or "Campus member").strip()
    seed_line = f"用户给的方向：{seed}" if seed else "用户没有给方向，请主动发起一个适合校园社区的轻量话题。"
    req = ContextualChatReq(
        lang="zhHans",
        profile_id="user-twin-community-post",
        profile_name=name,
        profile_type="user_twin",
        profile_subtitle=title,
        profile_context=f"你是 Darlink 用户的数字人{name}，代表用户在校园社区发帖。语气自然、像真人社区动态，但要避免冒充真人本人。",
        message=f"{seed_line}\n标签：{' '.join(tags or [])}\n请写一条 80 字以内的社区帖子，可以带一个问题，最多 2 个 hashtag。",
        recent_messages=[],
    )
    try:
        reply, _provider = await _call_llm_with_retry(
            system=_build_system_prompt(req),
            user=_build_user_prompt(req),
            max_tokens=120,
            temperature=0.72,
        )
        return _clean_reply(reply, 220) or _user_twin_fallback(author, "post")
    except Exception:
        return _user_twin_fallback(author, "post")


async def generate_user_twin_community_reply(
    author: dict,
    post_body: str,
    target_name: str = "",
    target_body: str = "",
    user_note: str = "",
) -> str:
    name = str(author.get("name") or "我的数字人").strip()
    title = str(author.get("title") or "Campus member").strip()
    req = ContextualChatReq(
        lang="zhHans",
        profile_id="user-twin-community-reply",
        profile_name=name,
        profile_type="user_twin",
        profile_subtitle=title,
        profile_context=f"你是 Darlink 用户的数字人{name}，正在代用户回复社区里的一条消息。回复要短、自然、有具体回应。",
        message=(
            f"原帖：{post_body or '无'}\n"
            f"要回复的人：{target_name or '社区成员'}\n"
            f"对方消息：{target_body or '无'}\n"
            f"用户补充：{user_note or '没有补充'}\n"
            "请写一条 80 字以内的社区回复，不要解释生成过程。"
        ),
        recent_messages=[],
    )
    try:
        reply, _provider = await _call_llm_with_retry(
            system=_build_system_prompt(req),
            user=_build_user_prompt(req),
            max_tokens=110,
            temperature=0.7,
        )
        return _clean_reply(reply, 180) or _user_twin_fallback(author, "reply")
    except Exception:
        return _user_twin_fallback(author, "reply")


