"""带回知乎: turn a chat with a classmate's twin into a Zhihu-style answer draft.

Zhihu's open platform has no publish API, so Darlink only drafts. The user edits the draft,
copies it and posts it on Zhihu themselves (the browser extension can also fill it in).

GET  /api/zhihu/answer-targets  questions the chat could answer (own / their stances, hot list)
POST /api/zhihu/draft-answer    draft from: the chat, the user's twin persona, and a sample of
                                the answers already under the question (question_answers API)
"""
import os
import re
import time
from typing import Dict, List

import httpx
from fastapi import APIRouter, Query
from pydantic import BaseModel, Field

import community_v2 as v2
import crud
import stances
import zhihu_oauth
import zhihu_reco
from routes import zhihu as zhihu_routes

router = APIRouter()

QUESTION_RE = re.compile(r"^https://www\.zhihu\.com/question/(\d+)")
ANSWERS_URL = "https://developer.zhihu.com/api/v1/content/question_answers"
_answers_cache: Dict[str, dict] = {}
ANSWERS_TTL = 3600  # the "问题发现" quota is about 100 calls a day


def question_url(url: str) -> str:
    match = QUESTION_RE.match((url or "").strip())
    return f"https://www.zhihu.com/question/{match.group(1)}" if match else ""


def _chat(session_id: str, user_token: str):
    session = crud.get_session_for_user(session_id, user_token) if session_id else None
    if not session:
        return None, []
    rows = crud.get_messages_since(session_id, crud.history_cutoff())
    msgs = [{"role": "me" if m.role == "user" else "them", "text": (m.text or "").strip()} for m in rows if (m.text or "").strip()]
    return session, msgs[-40:]


def _partner_id(session) -> int:
    name = getattr(session, "skill_name", "") or ""
    if name.startswith("ctx:user_twin:"):
        return crud.parse_user_profile_id(name.split(":", 2)[2]) or 0
    return 0


def _grams(text: str) -> set:
    out = set()
    for run in re.findall(r"[一-鿿]+", text or ""):
        out.update(run[i:i + 2] for i in range(len(run) - 1))
    out.update(w.lower() for w in re.findall(r"[A-Za-z]{3,}", text or ""))
    return out


def _stance_targets(user_id: int, who: str) -> List[dict]:
    out = []
    for s in stances.user_stances(user_id, 12):
        topic = stances.get_topic(s["topic_key"]) or {}
        url = question_url(topic.get("source_url") or "")
        if url:
            out.append({"title": s["question"], "url": url, "why": f"{who}表过态：{s['stance']}"})
    return out


@router.get("/api/zhihu/answer-targets")
async def answer_targets(user_token: str = Query(""), session_id: str = Query("")):
    user = crud.get_user_by_token(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    session, msgs = _chat(session_id, user_token)
    partner = _partner_id(session) if session else 0
    targets = _stance_targets(user.id, "你") + (_stance_targets(partner, "TA") if partner else [])
    # questions on Zhihu about what the two of them actually talked about
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    for kw in zhihu_oauth._keywords([m["text"] for m in msgs], 2):
        for it in (await zhihu_reco.search(kw, secret))[:6]:
            url = question_url(it.get("url") or "")
            if url and not any(t["url"] == url for t in targets):
                targets.append({"title": it.get("title"), "url": url, "why": f"知乎上在聊「{kw}」"})
    chat_grams = _grams(" ".join(m["text"] for m in msgs))
    hot = (await zhihu_routes.zhihu_hot()).get("items") or []
    scored = []
    for item in hot:
        url = question_url(item.get("url") or "")
        if not url:
            continue
        overlap = len(chat_grams & _grams(item.get("title", "") + item.get("summary", "")))
        scored.append((overlap, item.get("rank") or 99, {"title": item.get("title"), "url": url, "why": "知乎热榜"}))
    scored.sort(key=lambda x: (-x[0], x[1]))
    targets += [t for _, _, t in scored[:3]]
    seen, unique = set(), []
    for t in targets:
        if t["url"] not in seen:
            seen.add(t["url"])
            unique.append(t)
    return {"ok": True, "targets": unique[:8], "messages": len(msgs)}


async def _existing_answers(url: str) -> List[str]:
    hit = _answers_cache.get(url)
    if hit and time.time() - hit["at"] < ANSWERS_TTL:
        return hit["items"]
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    if not secret:
        return []
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            res = await client.get(ANSWERS_URL, params={"QuestionUrl": url, "Limit": 8}, headers={
                "Authorization": f"Bearer {secret}", "X-Request-Timestamp": str(int(time.time()))})
            data = res.json()
        if data.get("Code") != 0:
            raise RuntimeError(f"code={data.get('Code')} {data.get('Message')}")
        items = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", str(x.get("Summary") or ""))).strip()[:240]
                 for x in (data.get("Data") or {}).get("Items") or []]
        items = [x for x in items if x]
    except Exception as exc:
        print(f"⚠ zhihu question answers: {type(exc).__name__}: {exc}")
        return hit["items"] if hit else []
    _answers_cache[url] = {"at": time.time(), "items": items}
    return items


@router.get("/api/zhihu/share-preview")
async def share_preview(url: str = Query(""), user_token: str = Query("")):
    """A Zhihu link dropped into a twin chat: title/summary when we know them, and for question
    links a few answer excerpts so the twin has something to talk about. Article and single-answer
    pages can't be read (no open API, zhihu.com returns 403 to servers)."""
    if not crud.get_user_by_token(user_token):
        return {"ok": False, "reason": "auth_required"}
    url = (url or "").strip()
    if not re.match(r"^https://(www\.|zhuanlan\.)?zhihu\.com/", url) or len(url) > 300:
        return {"ok": False, "reason": "not_zhihu"}
    preview = await v2.link_preview(url)
    out = {"ok": True, "url": url, "title": preview.get("title", "") if preview.get("ok") else "",
           "summary": preview.get("summary", "") if preview.get("ok") else "", "answers": []}
    qurl = question_url(url)
    if qurl:
        out["kind"] = "question"
        out["answers"] = [a[:160] for a in (await _existing_answers(qurl))[:3]]
    else:
        out["kind"] = "article" if "zhuanlan." in url or "/p/" in url else "other"
    return out


class DraftBody(BaseModel):
    user_token: str = Field("", max_length=64)
    session_id: str = Field("", max_length=64)
    question_url: str = Field("", max_length=300)
    question_title: str = Field("", max_length=200)


def _fallback_draft(title: str, msgs: List[dict]) -> str:
    mine = [m["text"] for m in msgs if m["role"] == "me" and len(m["text"]) >= 6][-6:]
    theirs = [m["text"] for m in msgs if m["role"] == "them" and len(m["text"]) >= 6][-2:]
    parts = [f"最近和一位同学聊到「{title}」，聊完想法清楚了一些，记下来。"]
    if mine:
        parts.append("我的看法：\n" + "\n".join(f"- {t}" for t in mine))
    if theirs:
        parts.append("对方的一个角度让我印象挺深：\n" + "\n".join(f"> {t}" for t in theirs))
    parts.append("（草稿，发之前再改改）")
    return "\n\n".join(parts)


@router.post("/api/zhihu/draft-answer")
async def draft_answer(req: DraftBody):
    user = crud.get_user_by_token(req.user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    url = question_url(req.question_url)
    if not url:
        return {"ok": False, "reason": "bad_question_url"}
    title = req.question_title.strip()[:120] or "这个问题"
    _session, msgs = _chat(req.session_id, req.user_token)
    if not any(m["role"] == "me" for m in msgs):
        return {"ok": False, "reason": "no_chat"}
    answers = await _existing_answers(url)

    import distillation
    from zhihu_reco import _llm

    transcript = "\n".join(f"{'我' if m['role'] == 'me' else '对方'}：{m['text'][:200]}" for m in msgs)
    others = "\n".join(f"- {a}" for a in answers[:6]) or "（暂时读不到）"
    system = distillation.build_plaza_twin_system_prompt(user.id, "zhHans", adaptive_lang=False)
    prompt = (
        f"知乎问题：{title}\n\n"
        f"我刚和一位同学（对方是 TA 的 AI 分身）聊过相关的话，聊天记录：\n{transcript[:3500]}\n\n"
        f"这个问题下已有回答的摘要（避免重复，可以回应）：\n{others[:1500]}\n\n"
        "请用我本人的口吻，写一篇可以发在这个问题下的知乎回答草稿：\n"
        "- 300 到 600 字，第一句直接给出观点；\n"
        "- 观点以聊天里“我”说过的为准，可以写“和同学聊的时候，TA 提到……”来引用对方的角度，但不要写对方的名字；\n"
        "- 不编造聊天里没有的个人经历和数据；\n"
        "- 分段清楚，可以用小标题或列表，不要 markdown 的 # 号；不要说自己是 AI，不要提 Darlink。"
    )
    try:
        text = (await _llm(system, prompt, max_tokens=1100)).strip()
        by = "llm"
        if len(text) < 60:
            raise ValueError("too short")
    except Exception as exc:
        print(f"⚠ zhihu draft via template: {type(exc).__name__}: {exc}")
        text, by = _fallback_draft(title, msgs), "template"
    return {"ok": True, "draft": text[:3000], "question_url": url, "answers_seen": len(answers), "by": by}
