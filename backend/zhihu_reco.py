"""Personalised Zhihu content for the community page.

Pipeline (all results cached, so Zhihu/LLM calls stay small):
1. Interest profile per user: one LLM call turns the user's own profile (public answers, twin tags,
   path answers, their recent community posts) into 4-6 Zhihu search queries with weights plus
   interest strengths per category. Recomputed only when those inputs change.
2. Candidates: the hot list (official API, cached by routes/zhihu.py) and Zhihu search results for
   each of the user's queries (official zhihu_search, cached per query for 12 h, shared by users).
3. Hot items are classified once (LLM, cached by URL): category, campus fit, and "blocked" for
   accidents, disasters, crime, political conflict and other heavy topics, which are never shown.
4. Score = 0.45 interest + 0.20 quality + 0.20 freshness + 0.15 campus fit, plus click / discuss /
   "not interested" feedback; a diversity penalty keeps one category from filling the list.

State lives in data/zhihu_reco_state.json (interest profiles, feedback, item classes, daily call
counter); it holds no emails or tokens.
"""
import asyncio
import hashlib
import json
import math
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional

import httpx

CATEGORIES = [
    "学业考研", "求职实习", "AI与编程", "科技数码", "校园生活", "情感关系", "社交人际", "心理成长",
    "运动健身", "美食探店", "旅行户外", "影视综艺", "音乐艺术", "游戏动漫", "时尚美妆", "财经消费",
    "社会热点", "其他",
]
_CATEGORY_SET = set(CATEGORIES)

SEARCH_URL = "https://developer.zhihu.com/api/v1/content/zhihu_search"
SEARCH_TTL = 12 * 3600
DAILY_SEARCH_BUDGET = int(os.getenv("ZHIHU_SEARCH_DAILY_BUDGET", "4000"))  # platform limit is 5000/day
STATE_PATH = Path(__file__).resolve().parent.parent / "data" / "zhihu_reco_state.json"

# fallback when the LLM is unavailable: obvious heavy-news words
_BLOCK_WORDS = re.compile(
    r"(遇难|死亡|身亡|去世|撞亡|坠亡|丧生|遗体|尸|命案|杀害|凶手|判刑|死刑|枪击|爆炸|地震|洪灾|火灾|空难|事故|"
    r"战争|空袭|导弹|冲突|制裁|外交部|总统|政府|选举|恐袭|自杀|性侵|猥亵|虐待)"
)
_CAMPUS_WORDS = re.compile(r"(大学|大学生|学生|学校|校园|考研|保研|期末|毕业|实习|求职|室友|宿舍|导师|论文|专业|选课|社团|食堂)")

_state: Dict = {}
_state_loaded = False
_search_cache: Dict[str, Dict] = {}
_building: Dict[int, asyncio.Task] = {}
_search_sem: Optional[asyncio.Semaphore] = None  # Zhihu rate-limits bursts: one search at a time
_classifying: Optional[asyncio.Task] = None


# ---------------- state file ----------------
def _load_state() -> Dict:
    global _state, _state_loaded
    if not _state_loaded:
        try:
            _state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            _state = {}
        _state.setdefault("users", {})
        _state.setdefault("item_class", {})
        _state.setdefault("calls", {})
        _state_loaded = True
    return _state


def _save_state() -> None:
    state = _load_state()
    if len(state["item_class"]) > 3000:  # keep the class cache bounded
        for key in list(state["item_class"])[:-2000]:
            state["item_class"].pop(key, None)
    tmp = STATE_PATH.with_suffix(".tmp")
    tmp.write_text(json.dumps(state, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, STATE_PATH)


def _user_state(user_id: int) -> Dict:
    users = _load_state()["users"]
    return users.setdefault(str(user_id), {"interests": None, "input_hash": "", "feedback": {"hidden": [], "boost": {}}})


# ---------------- small helpers ----------------
def _parse_json(text: str):
    text = (text or "").strip()
    if text.startswith("```"):
        text = text.strip("`")
        text = text[text.find("\n") + 1:] if "\n" in text else text
    starts = [i for i in (text.find("{"), text.find("[")) if i != -1]
    if not starts:
        raise ValueError("no json")
    start = min(starts)
    end = max(text.rfind("}"), text.rfind("]"))
    return json.loads(text[start:end + 1])


def _clip01(value) -> float:
    try:
        return max(0.0, min(1.0, float(value)))
    except (TypeError, ValueError):
        return 0.0


def _today() -> str:
    return datetime.now().strftime("%Y-%m-%d")


async def _llm(system: str, user: str, max_tokens: int = 900) -> str:
    """One non-streaming Doubao call with reasoning off (fast, no TTFT fallback games)."""
    url = os.getenv("DOUBAO_API_URL", "https://ark.cn-beijing.volces.com/api/v3/chat/completions")
    key = os.getenv("DOUBAO_API_KEY") or os.getenv("ARK_API_KEY") or ""
    model = os.getenv("DOUBAO_MODEL", "doubao-seed-evolving")
    async with httpx.AsyncClient(timeout=60.0) as client:
        res = await client.post(
            url,
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "thinking": {"type": "disabled"},
                "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
                "max_tokens": max_tokens,
                "temperature": 0.2,
            },
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"]


# ---------------- hot item classification ----------------
def _heuristic_class(item: Dict) -> Dict:
    text = f"{item.get('title', '')} {item.get('summary', '')}"
    blocked = bool(_BLOCK_WORDS.search(text))
    campus = 0.8 if _CAMPUS_WORDS.search(text) else 0.4
    return {"category": "校园生活" if campus > 0.5 else "其他", "campus": campus, "blocked": blocked, "by": "rule"}


def item_class(item: Dict) -> Dict:
    return _load_state()["item_class"].get(item["url"]) or _heuristic_class(item)


async def _classify(items: List[Dict]) -> None:
    lines = "\n".join(f"{i}. {it['title']} —— {it.get('summary', '')[:80]}" for i, it in enumerate(items))
    prompt = (
        "给下面的知乎热榜条目分类。category 只能从这些里选一个：" + "、".join(CATEGORIES) + "。\n"
        "campus 是 0 到 1 的数，表示这个话题适不适合大学生在校园社交平台上轻松讨论。\n"
        "blocked 为 true 表示涉及死亡、事故、灾难、刑事案件、政治或国际冲突、战争，或其他沉重、敏感、"
        "容易引战的内容，不应推荐给学生。\n"
        '只输出 JSON 数组，例如 [{"i":0,"category":"校园生活","campus":0.8,"blocked":false}]\n\n' + lines
    )
    try:
        rows = _parse_json(await _llm("你是严谨的内容分类助手，只输出 JSON。", prompt, max_tokens=1600))
    except Exception as exc:
        print(f"⚠ zhihu classify failed: {type(exc).__name__}: {exc}")
        return
    cache = _load_state()["item_class"]
    for row in rows if isinstance(rows, list) else []:
        try:
            item = items[int(row.get("i"))]
        except (TypeError, ValueError, IndexError):
            continue
        category = row.get("category") if row.get("category") in _CATEGORY_SET else "其他"
        cache[item["url"]] = {
            "category": category,
            "campus": _clip01(row.get("campus")),
            "blocked": bool(row.get("blocked")) or bool(_BLOCK_WORDS.search(item["title"])),
            "by": "llm",
        }
    _save_state()


def ensure_classified(hot_items: List[Dict]) -> None:
    """Classify unseen hot items in the background; meanwhile rule-based classes are used."""
    global _classifying
    cache = _load_state()["item_class"]
    todo = [it for it in hot_items if it["url"] not in cache]
    if todo and (_classifying is None or _classifying.done()):
        _classifying = asyncio.create_task(_classify(todo))


# ---------------- user interest profile ----------------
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
        return
    prompt = (
        "根据这位大学生在校园社交平台上的资料，生成用来在知乎搜索、给他推荐内容的兴趣关键词。\n"
        "要求：4 到 6 个，每个 2 到 10 个字，具体可搜（例如“计算机考研经验”“城市徒步路线”“INFP 社交”），"
        "覆盖他的学习方向、爱好和社交需求；不要包含学校名、人名或联系方式。\n"
        "每个关键词给权重 w（0 到 1）和类别 category；再给出他对各类别的兴趣强度（只列大于 0 的）。\n"
        "类别只能从这些里选：" + "、".join(CATEGORIES) + "。\n"
        '只输出 JSON：{"queries":[{"q":"...","w":0.9,"category":"..."}],"categories":{"学业考研":0.8}}\n\n'
        "资料：\n" + (text or "（资料很少）")
    )
    try:
        data = _parse_json(await _llm("你是推荐系统的兴趣建模助手，只输出 JSON。", prompt))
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
        print(f"⚠ zhihu interests via rules for user {user_id}: {type(exc).__name__}: {exc}")
        interests = _fallback_interests(text)
    state.update(interests=interests, input_hash=digest, built_at=int(time.time()))
    _save_state()
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    for q in interests.get("queries") or []:  # warm the search cache so the next page load is instant
        await search(q["q"], secret)


def ensure_interests(user_id: int) -> bool:
    """True when an interest profile is ready; otherwise starts building it in the background."""
    state = _user_state(user_id)
    fresh = state.get("interests") and time.time() - state.get("built_at", 0) < 24 * 3600
    if fresh:
        return True
    task = _building.get(user_id)
    if task is None or task.done():
        _building[user_id] = asyncio.create_task(_build_interests(user_id))
    return bool(state.get("interests"))


# ---------------- Zhihu search ----------------
def _search_item(raw: Dict, query: str) -> Optional[Dict]:
    title = re.sub(r"<[^>]+>", "", str(raw.get("Title") or "")).strip()
    title = re.sub(r"\s*[-–—|]\s*知乎\s*$", "", title)
    url = str(raw.get("Url") or "").strip()
    if not title or not re.match(r"^https://(www\.zhihu\.com|zhuanlan\.zhihu\.com)/", url):
        return None
    if re.search(r"小程序|公众号|加[vV微]|微信号|vx|优惠券|下载\s*APP|广告|推广|代写|兼职", title + str(raw.get("ContentText") or "")[:200]):
        return None  # ads and promotions
    summary = re.sub(r"<[^>]+>|\[(图片|视频|动图|链接)\]|\s+", " ", str(raw.get("ContentText") or "")).strip()
    return {
        "title": title[:120],
        "url": url,
        "summary": summary[:140],
        "thumbnail": "",
        "heat": "",
        "votes": int(raw.get("VoteUpCount") or 0),
        "comments": int(raw.get("CommentCount") or 0),
        "author": str(raw.get("AuthorName") or "")[:30],
        "author_avatar": str(raw.get("AuthorAvatar") or ""),
        "author_badge": str(raw.get("AuthorBadgeText") or "")[:40],
        "time": int(raw.get("EditTime") or raw.get("CreateTime") or 0),
        "query": query,
    }


async def search(query: str, secret: str) -> List[Dict]:
    hit = _search_cache.get(query)
    if hit and time.time() - hit["at"] < SEARCH_TTL:
        return hit["items"]
    calls = _load_state()["calls"]
    today = _today()
    if calls.get("day") != today:
        calls.clear()
        calls["day"] = today
    if calls.get("search", 0) >= DAILY_SEARCH_BUDGET or not secret:
        return hit["items"] if hit else []
    global _search_sem
    if _search_sem is None:
        _search_sem = asyncio.Semaphore(1)
    try:
        async with _search_sem:
            hit = _search_cache.get(query)  # another request may have fetched it while we waited
            if hit and time.time() - hit["at"] < SEARCH_TTL:
                return hit["items"]
            async with httpx.AsyncClient(timeout=8.0) as client:
                for attempt in range(3):
                    calls["search"] = calls.get("search", 0) + 1
                    res = await client.get(
                        SEARCH_URL,
                        params={"Query": query, "Count": 10},
                        headers={"Authorization": f"Bearer {secret}", "X-Request-Timestamp": str(int(time.time())),
                                 "Content-Type": "application/json"},
                    )
                    data = res.json()
                    if data.get("Code") == 30001 and attempt < 2:  # rate limited: back off and retry
                        await asyncio.sleep(1.5 * (attempt + 1))
                        continue
                    break
            await asyncio.sleep(0.4)
        if data.get("Code") != 0:
            raise RuntimeError(f"code={data.get('Code')} {data.get('Message')}")
        items = [x for x in (_search_item(r, query) for r in (data.get("Data") or {}).get("Items") or []) if x]
    except Exception as exc:
        print(f"⚠ zhihu search '{query}' failed: {type(exc).__name__}: {exc}")
        return hit["items"] if hit else []
    _search_cache[query] = {"at": time.time(), "items": items}
    _save_state()
    return items


# ---------------- ranking ----------------
def _quality_hot(rank: int) -> float:
    return max(0.0, 1.0 - (rank - 1) / 30.0)


def _quality_votes(votes: int) -> float:
    return min(1.0, math.log1p(max(0, votes)) / math.log1p(5000))


def _freshness(ts: int) -> float:
    if not ts:
        return 0.4
    age_days = max(0.0, (time.time() - ts) / 86400.0)
    return 0.5 ** (age_days / 180.0)


def rank_items(hot_items: List[Dict], searched: List[Dict], interests: Optional[Dict], feedback: Dict, limit: int = 12):
    hidden = set(feedback.get("hidden") or [])
    boost = feedback.get("boost") or {}
    cat_w = (interests or {}).get("categories") or {}
    query_info = {q["q"]: q for q in (interests or {}).get("queries") or []}
    candidates, seen = [], set()

    for item in hot_items:
        cls = item_class(item)
        if cls["blocked"] or item["url"] in hidden:
            continue
        cat = cls["category"]
        interest = min(1.0, max(0.0, cat_w.get(cat, 0.0) + boost.get(cat, 0.0)))
        score = 0.45 * interest + 0.20 * _quality_hot(item["rank"]) + 0.20 * 1.0 + 0.15 * cls["campus"]
        reason = f"热榜 · 你关注的{cat}" if cat_w.get(cat, 0) >= 0.5 else "知乎热榜"
        candidates.append({**item, "source": "hot", "category": cat, "score": score, "reason": reason})

    for item in searched:
        info = query_info.get(item["query"], {"w": 0.6, "category": "其他"})
        cat = info["category"]
        if item["url"] in hidden or _BLOCK_WORDS.search(item["title"]):
            continue
        interest = min(1.0, max(info["w"], cat_w.get(cat, 0.0)) + boost.get(cat, 0.0))
        score = 0.45 * interest + 0.20 * _quality_votes(item["votes"]) + 0.20 * _freshness(item["time"]) + 0.15 * 0.8
        candidates.append({**item, "source": "search", "category": cat, "score": score,
                           "reason": f"和你的兴趣「{item['query']}」相关"})

    candidates.sort(key=lambda c: c["score"], reverse=True)
    picked, per_cat, per_query = [], {}, {}
    pool = list(candidates)
    while pool and len(picked) < limit:
        best = max(pool, key=lambda c: c["score"] - 0.12 * per_cat.get(c["category"], 0)
                   - 0.08 * per_query.get(c.get("query"), 0))
        pool.remove(best)
        key = re.sub(r"\W", "", best["title"])[:30]
        if best["url"] in seen or key in seen:
            continue
        seen.update({best["url"], key})
        per_cat[best["category"]] = per_cat.get(best["category"], 0) + 1
        if best.get("query"):
            per_query[best["query"]] = per_query.get(best["query"], 0) + 1
        picked.append(best)
    out = []
    for c in picked:
        out.append({k: c.get(k, "") for k in ("title", "url", "summary", "thumbnail", "heat", "source", "category",
                                              "reason", "votes", "author")} | {"score": round(c["score"], 3)})
    return out


def record_feedback(user_id: int, url: str, category: str, action: str) -> None:
    fb = _user_state(user_id)["feedback"]
    fb.setdefault("hidden", [])
    fb.setdefault("boost", {})
    if category not in _CATEGORY_SET:
        category = ""
    if action == "hide":
        if url and url not in fb["hidden"]:
            fb["hidden"] = (fb["hidden"] + [url])[-300:]
        if category:
            fb["boost"][category] = max(-0.6, fb["boost"].get(category, 0.0) - 0.15)
    elif action in {"click", "discuss"} and category:
        step = 0.15 if action == "discuss" else 0.08
        fb["boost"][category] = min(0.6, fb["boost"].get(category, 0.0) + step)
    _save_state()
