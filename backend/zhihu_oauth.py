"""Zhihu account login (OAuth 2.0 authorization code) and the Zhihu "seed" for a new twin.

Flow (https://developer.zhihu.com/docs -> 接入知乎 OAuth):
  1. /api/auth/zhihu/start sends the browser to openapi.zhihu.com/authorize
  2. Zhihu redirects to ZHIHU_OAUTH_REDIRECT_URI?authorization_code=...
  3. we swap the code for an access_token (valid ~1 h, no refresh token), read the user,
     and right away import what the user allowed us to see: their public creations
     (answers / articles / pins / questions: title + summary), who they follow and recent
     saves. That snapshot, plus a short digest of it, is kept in UserProfile.meta["zhihu"].
  4. the browser goes back to Darlink with a one-time ticket (never the session token in a URL).

The digest seeds the twin: onboarding prefill (nickname, three words), and a
"来自知乎的我" section that user_onboarding appends to the twin skill and to the
matching text. Users with an empty Zhihu account just get the normal questionnaire.
"""
from __future__ import annotations

import asyncio
import json
import os
import re
import secrets
import time
from collections import Counter
from typing import Dict, List, Optional
from urllib.parse import urlencode

import httpx

import crud
from db import SessionLocal
from models import UserProfile

AUTHORIZE_URL = "https://openapi.zhihu.com/authorize"
TOKEN_URL = "https://openapi.zhihu.com/access_token"
USER_URL = "https://openapi.zhihu.com/user"
API = "https://developer.zhihu.com/api/v1"

_TICKETS: Dict[str, dict] = {}  # one-time ticket -> {"session": ..., "at": ts}
_TICKET_TTL = 180


def app_id() -> str:
    return os.getenv("ZHIHU_OAUTH_APP_ID", "").strip()


def app_key() -> str:
    return os.getenv("ZHIHU_OAUTH_APP_KEY", "").strip()


def redirect_uri() -> str:
    return os.getenv("ZHIHU_OAUTH_REDIRECT_URI", "").strip()


def configured() -> bool:
    return bool(app_id() and app_key() and redirect_uri())


def authorize_url() -> str:
    return f"{AUTHORIZE_URL}?{urlencode({'redirect_uri': redirect_uri(), 'app_id': app_id(), 'response_type': 'code'})}"


# ---------------- tickets ----------------
def issue_ticket(session: dict) -> str:
    now = time.time()
    for key in [k for k, v in _TICKETS.items() if now - v["at"] > _TICKET_TTL]:
        _TICKETS.pop(key, None)
    ticket = secrets.token_urlsafe(24)
    _TICKETS[ticket] = {"session": session, "at": now}
    return ticket


def redeem_ticket(ticket: str) -> Optional[dict]:
    item = _TICKETS.pop(ticket or "", None)
    if not item or time.time() - item["at"] > _TICKET_TTL:
        return None
    return item["session"]


# ---------------- Zhihu calls ----------------
async def exchange_code(client: httpx.AsyncClient, code: str) -> str:
    res = await client.post(
        TOKEN_URL,
        data={
            "app_id": app_id(),
            "app_key": app_key(),
            "grant_type": "authorization_code",
            "redirect_uri": redirect_uri(),
            "code": code,
        },
    )
    data = res.json()
    inner = data.get("data") if isinstance(data, dict) else None
    token = None
    if isinstance(data, dict):
        token = data.get("access_token") or (inner.get("access_token") if isinstance(inner, dict) else None)
    if not token:
        raise RuntimeError(f"token exchange failed: {str(data)[:200]}")
    return token


async def fetch_user(client: httpx.AsyncClient, token: str) -> dict:
    res = await client.get(USER_URL, headers={"Authorization": f"Bearer {token}"})
    data = res.json()
    if isinstance(data, dict) and isinstance(data.get("data"), dict):
        data = data["data"]
    if not isinstance(data, dict) or data.get("code") not in (None, 0):
        raise RuntimeError(f"user info failed: {str(data)[:200]}")
    return data


def _first(d: dict, *keys, default=""):
    for k in keys:
        v = d.get(k)
        if v not in (None, ""):
            return v
    return default


def normalize_user(raw: dict) -> dict:
    # /user returns: uid, hash_id, fullname, headline, description, avatar_path, url, gender, email, phone…
    # We keep only public profile fields; never email or phone.
    uid = str(_first(raw, "uid", "id", "user_id", "hash_id", "url_token"))
    url = str(_first(raw, "url"))
    token = str(_first(raw, "url_token", "urlToken"))
    if not token:
        match = re.search(r"/people/([^/?#]+)", url)
        token = match.group(1) if match else ""
    return {
        "uid": uid,
        "name": str(_first(raw, "fullname", "name", "nickname", default="知乎用户")),
        "headline": str(_first(raw, "headline", "description")),
        "avatar": str(_first(raw, "avatar_path", "avatar_url", "avatar")),
        "url_token": token,
        "url": url if url.startswith("https://") else (f"https://www.zhihu.com/people/{token}" if token else ""),
        "gender": _first(raw, "gender", default=None),
    }


async def _open_api(client: httpx.AsyncClient, path: str, oauth_token: str, params: dict) -> dict:
    secret = os.getenv("ZHIHU_ACCESS_SECRET", "").strip()
    if not secret:
        return {}
    headers = {"Authorization": f"Bearer {secret}", "X-Request-Timestamp": str(int(time.time())), "Content-Type": "application/json"}
    if oauth_token:
        headers["X-OAuth-Token"] = oauth_token
    data = None
    for attempt in range(4):
        try:
            res = await client.get(f"{API}/{path}", params=params, headers=headers)
            data = res.json()
            if isinstance(data, dict) and data.get("Code") == 30001:  # per-second limit: wait and retry
                await asyncio.sleep(1.2 * (attempt + 1))
                continue
            break
        except Exception as exc:  # one missing source must not break login
            print(f"⚠ zhihu {path} (try {attempt + 1}): {type(exc).__name__}: {exc}")
            await asyncio.sleep(0.8 * (attempt + 1))
    if not isinstance(data, dict):
        return {}
    if data.get("Code") != 0:
        print(f"⚠ zhihu {path}: code={data.get('Code')} {data.get('Message')}")
        return {}
    return data.get("Data") or {}


def _clean(text, limit: int) -> str:
    text = re.sub(r"<[^>]+>", " ", str(text or ""))
    return re.sub(r"\s+", " ", text).strip()[:limit]


async def import_snapshot(oauth_token: str) -> dict:
    # one at a time: parallel calls got their connections dropped (EndOfStream) in testing
    async with httpx.AsyncClient(timeout=10.0) as client:
        contents = await _open_api(client, "user/contents", oauth_token, {"ContentType": "all", "Limit": 50})
        await asyncio.sleep(1.1)  # the platform allows about one call per second
        followees = await _open_api(client, "user/followees", oauth_token, {"Limit": 50})
        await asyncio.sleep(1.1)
        saves = await _open_api(client, "user/collections", oauth_token, {"Limit": 30})
        liked = {}
        if ((contents.get("Paging") or {}).get("Totals") or 0) > 50:  # top-liked only adds something for big accounts
            await asyncio.sleep(1.1)
            liked = await _open_api(client, "user/contents", oauth_token, {"ContentType": "all", "Limit": 20, "SortField": "like_count"})
    seen = set()
    items = []
    for raw in (contents.get("Items") or []) + (liked.get("Items") or []):
        url = raw.get("Url") or ""
        if url in seen:
            continue
        seen.add(url)
        items.append({
            "type": raw.get("ContentType") or "",
            "title": _clean(raw.get("Title"), 120),
            "summary": _clean(raw.get("Summary"), 280),
            "url": url,
            "likes": int(raw.get("LikeCount") or 0),
            "created_at": int(raw.get("CreatedAt") or 0),
        })
    follow = [{
        "name": _clean(f.get("Fullname"), 40),
        "headline": _clean(f.get("Headline"), 80),
        "url": f.get("Url") or "",
        "followers": int(f.get("FollowerCount") or 0),
    } for f in (followees.get("Items") or [])]
    saved = [{
        "type": s.get("ContentType") or "",
        "title": _clean(s.get("Title"), 120),
        "summary": _clean(s.get("Summary"), 200),
        "url": s.get("Url") or "",
        "folders": [_clean(f.get("Title"), 30) for f in (s.get("Favlists") or [])],
    } for s in (saves.get("Items") or [])]
    return {
        "contents": items,
        "contents_total": int(((contents.get("Paging") or {}).get("Totals")) or len(items)),
        "followees": follow,
        "followees_total": int(((followees.get("Paging") or {}).get("Totals")) or len(follow)),
        "collections": saved,
        "fetched_at": int(time.time()),
    }


# ---------------- digest ----------------
_FILLER = re.compile(r"如何|什么|为什么|怎么|怎样|看待|是否|哪些|有没有|可以|觉得|一个|我们|你们|他们|自己|这个|那个|现在|时候|大家|应该|问题|评价|体验|感受|公众号|全网|分享|关注|知乎|回答|作者|博主|主页|欢迎|合作|同名|私信|签约|很多|其实|还是|就是|因为|所以|但是|然后|不过|已经|真的|没有|不是|一下|一直|最近|今天|为什|一种|好看|有什|这样|哪个|有哪|样的|一家|打算|无人|干货|攻略|经验|公司")


def _keywords(texts: List[str], top: int = 6) -> List[str]:
    """Topics without a segmenter: 2-4 character pieces that show up in at least two items."""
    df: Counter = Counter()
    for text in dict.fromkeys(t for t in texts if t):  # the same title saved twice counts once
        grams = set()
        for run in re.findall(r"[\u4e00-\u9fff]+", text or ""):
            for n in (4, 3, 2):
                for i in range(len(run) - n + 1):
                    piece = run[i:i + n]
                    if not _FILLER.search(piece) and not re.search(r"[的了是在和与或也就都吗呢吧啊么着过]", piece):
                        grams.add(piece)
        grams.update(w.lower() for w in re.findall(r"[A-Za-z][A-Za-z0-9+#.]{1,20}", text or ""))
        df.update(grams)
    ranked = sorted((g for g, c in df.items() if c >= 2), key=lambda g: (-df[g] * min(len(g), 4), -len(g)))
    picked: List[str] = []
    for g in ranked:
        if any(g in p or p in g or any(g[i:i + 2] in p for i in range(len(g) - 1)) for p in picked):
            continue  # skip pieces that overlap a picked topic (转让定价 / 事转让定)
        picked.append(g)
        if len(picked) >= top:
            break
    return picked


def avatar_url(user_id: int) -> str:
    """The linked Zhihu account's avatar at 480px, or "" (zhimg hands out the 100px "_l" size)."""
    data = load_zhihu(user_id) or {}
    url = str(((data.get("user") or {}).get("avatar")) or ((data.get("digest") or {}).get("avatar")) or "").strip()
    url = re.sub(r"^http://", "https://", url)
    if not re.match(r"^https://[a-z0-9-]+\.zhimg\.com/", url, re.I):
        return ""
    return re.sub(r"_(l|xl|m|s|is)\.(jpe?g|png|webp)(\?.*)?$", r"_xll.\2", url, flags=re.I)


def rule_digest(user: dict, snap: dict) -> dict:
    contents = snap.get("contents") or []
    titles = [c["title"] for c in contents if c.get("title")]
    saved_titles = [c["title"] for c in snap.get("collections") or [] if c.get("title")]
    follows = snap.get("followees") or []
    topics = _keywords(titles + saved_titles)  # followee headlines are mostly bios and ads, too noisy
    by_type = Counter(c.get("type") for c in contents)
    top = sorted(contents, key=lambda c: c.get("likes", 0), reverse=True)[:5]
    return {
        "nickname": user.get("name") or "",
        "headline": user.get("headline") or "",
        "avatar": user.get("avatar") or "",
        "topics": topics,
        "counts": {
            "contents": snap.get("contents_total", len(contents)),
            "answers": by_type.get("answer", 0),
            "articles": by_type.get("article", 0),
            "pins": by_type.get("pin", 0),
            "questions": by_type.get("question", 0),
            "followees": snap.get("followees_total", len(follows)),
            "collections": len(snap.get("collections") or []),
        },
        "highlights": [{"title": c["title"], "url": c["url"], "type": c["type"], "likes": c["likes"]} for c in top if c.get("title")],
        "followed": [{"name": f["name"], "headline": f["headline"], "url": f["url"]} for f in follows[:6]],
        "summary": "",
        "voice": "",
        "self_words": "",
        "by": "rule",
    }


async def llm_digest(digest: dict, snap: dict) -> dict:
    """Ask the model for a short portrait; keep the rule digest if the model is unavailable."""
    if not (os.getenv("DOUBAO_API_KEY") or os.getenv("ARK_API_KEY")):
        return digest
    import zhihu_reco  # reuse its Doubao call

    lines = [f"昵称：{digest['nickname']}", f"一句话介绍：{digest['headline']}"]
    for c in (snap.get("contents") or [])[:30]:
        lines.append(f"[{c['type']}] {c['title']} —— {c['summary'][:120]}")
    for s in (snap.get("collections") or [])[:15]:
        lines.append(f"[收藏] {s['title']}")
    for f in (snap.get("followees") or [])[:15]:
        lines.append(f"[关注] {f['name']}：{f['headline']}")
    system = (
        "你在为一个校园社交产品给新用户起草数字分身的初稿。下面是用户授权导入的知乎公开数据（标题与摘要，不是全文）。"
        "只根据这些材料推断，不要编造经历；材料少就说得少。"
        "[关注] 不知道是哪年关注的，还混着机构号和营销号：只有 [收藏] 或自己写的内容里也出现相关内容时，才能把它算成兴趣。输出 JSON："
        '{"summary":"两三句话，用第三人称写这个人关心什么、怎么看问题","voice":"一句话描述TA在知乎上的表达风格",'
        '"self_words":"三个词，用、分隔","topics":["4到6个兴趣关键词"]}'
    )
    try:
        text = await asyncio.wait_for(zhihu_reco._llm(system, "\n".join(lines)[:6000], max_tokens=500), timeout=25)
        match = re.search(r"\{.*\}", text, re.S)
        data = json.loads(match.group(0)) if match else {}
    except Exception as exc:
        print(f"⚠ zhihu digest llm: {type(exc).__name__}: {exc}")
        return digest
    out = dict(digest)
    for key in ("summary", "voice", "self_words"):
        if isinstance(data.get(key), str):
            out[key] = data[key].strip()[:300]
    if isinstance(data.get("topics"), list) and data["topics"]:
        out["topics"] = [str(t).strip()[:12] for t in data["topics"] if str(t).strip()][:6]
    out["by"] = "llm"
    return out


def digest_markdown(digest: dict) -> str:
    """The section appended to the twin skill / matching text."""
    if not digest:
        return ""
    c = digest.get("counts") or {}
    parts = ["## 来自知乎的我（用户授权导入，仅公开内容的标题与摘要）"]
    if digest.get("headline"):
        parts.append(f"- 知乎一句话介绍：{digest['headline']}")
    if digest.get("summary"):
        parts.append(f"- 画像：{digest['summary']}")
    if digest.get("voice"):
        parts.append(f"- 表达风格：{digest['voice']}")
    if digest.get("topics"):
        parts.append(f"- 常聊的话题：{'、'.join(digest['topics'])}")
    if c:
        parts.append(f"- 知乎上写过 {c.get('answers', 0)} 个回答、{c.get('articles', 0)} 篇文章、{c.get('pins', 0)} 条想法，关注了 {c.get('followees', 0)} 人")
    for h in (digest.get("highlights") or [])[:5]:
        parts.append(f"- 写过：「{h['title']}」")
    if digest.get("followed"):
        parts.append("- 关注的人：" + "；".join(f"{f['name']}（{f['headline']}）" if f.get("headline") else f["name"] for f in digest["followed"][:5]))
    parts.append("说话时可以自然带出这些兴趣和观点，但不要逐条复述，也不要提“知乎数据”这几个字。")
    return "\n".join(parts)


def card_evidence(digest: dict, snapshot: dict) -> str:
    """Zhihu material for the profile card prompt: what the user wrote and saved, plus weaker signals."""
    if not digest:
        return ""
    lines = []
    if digest.get("headline"):
        lines.append(f"- 一句话介绍：{digest['headline']}")
    if digest.get("summary"):
        lines.append(f"- 初步印象：{digest['summary']}")
    if digest.get("voice"):
        lines.append(f"- 表达风格：{digest['voice']}")
    for h in (digest.get("highlights") or [])[:6]:
        lines.append(f"- 自己写过：「{h['title']}」")
    # contents carry a publish time; the newest say most about who they are now
    recent = sorted((c for c in (snapshot or {}).get("contents") or [] if c.get("title") and c.get("created_at")), key=lambda c: -c["created_at"])[:4]
    for c in recent:
        if not any(h.get("title") == c["title"] for h in digest.get("highlights") or []):
            lines.append(f"- 最近写过（{time.strftime('%Y-%m', time.localtime(c['created_at']))}）：「{c['title']}」")
    saved = list(dict.fromkeys(x["title"] for x in (snapshot or {}).get("collections") or [] if x.get("title")))
    for t in saved[:15]:
        lines.append(f"- 最近收藏：「{t[:40]}」")
    if digest.get("topics"):
        lines.append(f"- 反复出现的词：{'、'.join(digest['topics'])}")
    followed = [f["name"] for f in (digest.get("followed") or []) if f.get("name")]
    if followed:
        lines.append(f"- 关注的账号（不知道是哪年关注的，也混着机构号和营销号；只有收藏或自己写的内容里也出现相关内容时才能提）：{'、'.join(followed[:6])}")
    return "\n".join(lines)


def current_digest(user_id: int) -> dict:
    """The stored digest; a rule digest is rebuilt from the snapshot so topic fixes apply to old logins."""
    data = load_zhihu(user_id)
    digest = data.get("digest") or {}
    if digest and digest.get("by") != "llm" and data.get("snapshot"):
        digest = rule_digest(data.get("user") or {}, data["snapshot"])
    return digest


def is_rich(digest: dict) -> bool:
    """Enough on Zhihu to draft the profile card without the questionnaire chats."""
    c = digest.get("counts") or {}
    written = sum(int(c.get(k) or 0) for k in ("answers", "articles", "pins", "questions"))
    saved = int(c.get("collections") or 0)
    return len(digest.get("topics") or []) >= 3 and (written >= 3 or saved >= 10)


_INTENT_CARD = {
    "study": ("学习搭子", "想找一起准备{t}的搭子", "希望找到能一起学、互相督促的人，从{t}聊起最自然。"),
    "social": ("社交搭子", "想找能聊{t}的朋友", "比起尬聊，更想和对{t}也有兴趣的人边聊边玩。"),
    "romance": ("恋爱对象", "希望遇到也在意{t}的人", "想慢慢认识一个聊得来的人，能从{t}一路聊到生活里的小事。"),
}


def _quoted(items: List[str]) -> str:
    return "".join(f"「{x}」" for x in items)


def rule_cards(digest: dict, snapshot: dict, intent: str, questionnaire: dict) -> List[dict]:
    """Three profile cards from Zhihu alone, for when the model is unavailable."""
    topics = [t for t in digest.get("topics") or [] if t]
    if not topics:
        return []
    c = digest.get("counts") or {}
    written = [h["title"] for h in digest.get("highlights") or [] if h.get("title")]
    saved = list(dict.fromkeys(x["title"] for x in (snapshot or {}).get("collections") or [] if x.get("title")))
    # the titles that best show the top topics
    pool = written or saved
    evidence = sorted(pool, key=lambda t: -sum(k in t for k in topics[:4]))[:2]
    school = str(questionnaire.get("school") or "").strip()
    words = str(questionnaire.get("selfWords") or digest.get("self_words") or "").strip()

    if digest.get("summary"):
        first_body = digest["summary"]
    elif written:
        first_body = f"在知乎写过 {c.get('answers', 0)} 个回答、{c.get('articles', 0)} 篇文章，常写{_quoted(topics[:3])}。"
    else:
        first_body = f"在知乎更多是看和收藏，收藏过 {c.get('collections') or len(saved)} 条内容，最常出现的是{_quoted(topics[:3])}。"
    second_body = ("最近在看：" + "；".join(f"「{t[:30]}」" for t in evidence) + "。") if evidence else f"对「{topics[0]}」有自己的想法。"
    if digest.get("voice"):
        second_body += digest["voice"]
    label, title_tpl, body_tpl = _INTENT_CARD.get(intent, _INTENT_CARD["social"])
    third_body = body_tpl.format(t=_quoted(topics[:2])) + (f"在{school}。" if school else "") + (f"用三个词形容自己：{words}。" if words else "")
    return [
        {"label": "知乎上的我", "title": digest.get("headline") or f"常在知乎看{_quoted(topics[:2])}", "body": first_body, "tags": topics[:3]},
        {"label": "最近关心", "title": f"也常看{_quoted(topics[2:4] or topics[:1])}", "body": second_body, "tags": topics[3:6] or topics[:2]},
        {"label": label, "title": title_tpl.format(t=_quoted(topics[:2])), "body": third_body, "tags": [x for x in (school, label) if x]},
    ]


# ---------------- storage ----------------
def save_zhihu(user_id: int, user: dict, snap: dict, digest: dict) -> None:
    db = SessionLocal()
    try:
        prof = db.query(UserProfile).filter_by(user_id=user_id).first()
        if not prof:
            prof = UserProfile(user_id=user_id, profile_text="", vector=[], meta={})
            db.add(prof)
        meta = dict(prof.meta or {})
        meta["zhihu"] = {"user": user, "snapshot": snap, "digest": digest, "linked_at": int(time.time())}
        prof.meta = meta
        db.commit()
    finally:
        db.close()


def load_zhihu(user_id: int) -> dict:
    prof = crud.get_user_profile(user_id)
    return ((prof.meta or {}).get("zhihu") or {}) if prof else {}


def email_for(uid: str) -> str:
    safe = re.sub(r"[^A-Za-z0-9_-]", "", uid)[:48] or secrets.token_hex(6)
    return f"zhihu-{safe}@users.zhihu.darlink"
