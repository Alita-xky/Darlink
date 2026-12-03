"""Community v2: post types (note / buddy / poll / link), bookmarks, ranked feed with tabs and tags,
twin-written drafts and safe link previews. Builds on community_store's post rows."""
import asyncio
import ipaddress
import math
import html as _html
import re
import socket
import time
from datetime import datetime
from typing import Optional
from urllib.parse import urljoin, urlparse

import httpx

import community_store as cs
from db import SessionLocal
from models import (CommunityBookmark, CommunityBuddyJoin, CommunityComment, CommunityLike, CommunityPollVote,
                    CommunityPost, StanceTopic, User, UserProfile, UserStance)

TYPES = {"note", "buddy", "poll", "link", "who"}
ACTIVITIES = ["约自习", "约饭", "约运动", "约看展", "约旅行", "约游戏", "其他"]
_ESC = re.compile(r"\s+")


def _clean(text, limit):
    return _ESC.sub(" ", str(text or "")).strip()[:limit]


def _viewer(db, token):
    token = (token or "").strip()
    return db.query(User).filter_by(user_token=token).first() if token else None


def _profile_meta(db, user_id):
    prof = db.query(UserProfile).filter_by(user_id=user_id).first() if user_id else None
    return (prof.meta or {}) if prof else {}


def _school(meta):
    return ((meta.get("onboarding") or {}).get("questionnaire") or {}).get("school") or ""


def _published_profile_id(meta, user_id):
    import crud
    listings = crud.resolve_plaza_listings(meta) if meta else {}
    for v in (listings or {}).values():
        if (v or {}).get("published"):
            return v.get("profile_id") or f"user-{user_id}"
    listing = meta.get("plaza_listing") or {}
    return (listing.get("profile_id") or f"user-{user_id}") if listing.get("published") else ""


def _extra_for_view(db, post, viewer_id):
    extra = dict(post.extra or {})
    kind = post.post_type or "note"
    if kind == "poll":
        options = [str(o)[:20] for o in (extra.get("options") or [])][:4]
        rows = db.query(CommunityPollVote.option_index, CommunityPollVote.user_id).filter_by(post_id=post.id).all()
        counts = [0] * len(options)
        mine = None
        for idx, uid in rows:
            if 0 <= idx < len(counts):
                counts[idx] += 1
            if viewer_id and uid == viewer_id:
                mine = idx
        total = sum(counts)
        return {"options": options, "counts": counts, "total": total, "mine": mine,
                "pcts": [round(100 * c / total) if total else 0 for c in counts]}
    if kind == "buddy":
        joins = db.query(CommunityBuddyJoin.user_id).filter_by(post_id=post.id).all()
        ids = [j[0] for j in joins]
        capacity = int(extra.get("capacity") or 2)
        names = [cs._public_user_summary(db, uid).get("name") for uid in ids[:6]]
        return {"activity": extra.get("activity") or "其他", "when": extra.get("when") or "", "where": extra.get("where") or "",
                "capacity": capacity, "joined": len(ids), "left": max(0, capacity - 1 - len(ids)),
                "joined_names": names, "i_joined": bool(viewer_id and viewer_id in ids)}
    if kind == "link":
        return {k: extra.get(k, "") for k in ("url", "title", "summary", "thumbnail", "domain")}
    if kind == "who":
        rows = db.query(CommunityPollVote.option_index, CommunityPollVote.user_id).filter_by(post_id=post.id).all()
        counts = [0, 0]
        mine = None
        for idx, uid in rows:
            if idx in (0, 1):
                counts[idx] += 1
            if viewer_id and uid == viewer_id:
                mine = idx
        total = sum(counts)
        own = bool(viewer_id and viewer_id == post.user_id)
        out = {"question": extra.get("question") or "", "A": extra.get("A") or "", "B": extra.get("B") or "",
               "total": total, "mine": mine, "own": own, "revealed": own or mine is not None}
        if out["revealed"]:  # the answer is only shown to people who guessed (and to the author)
            real = 0 if extra.get("real_is") == "A" else 1
            out.update(real_is="A" if real == 0 else "B", pcts=[round(100 * c / total) if total else 0 for c in counts],
                       fooled_pct=round(100 * counts[1 - real] / total) if total else 0,
                       right=(mine == real) if mine is not None else None)
        return out
    return {}


def _row(db, post, viewer, liked, bookmarked, viewer_school):
    base = cs._post_row(db, post, liked_post_ids=liked, viewer_user_id=viewer.id if viewer else None)
    meta = _profile_meta(db, post.user_id)
    kind = post.post_type or "note"
    extra = _extra_for_view(db, post, viewer.id if viewer else None)
    cover = {"kind": "text"}
    if post.image_url:
        cover = {"kind": "image", "url": post.image_url}
    elif kind == "link" and extra.get("thumbnail"):
        cover = {"kind": "image", "url": extra["thumbnail"]}
    author_school = _school(meta)
    base["tags"] = [_tag(t) for t in (base.get("tags") or []) if _tag(t)]
    base.update({
        "post_type": kind,
        "visibility": "friends" if (post.extra or {}).get("vis") == "friends" else "public",
        "title": post.title or "",
        "extra": extra,
        "cover": cover,
        "bookmarked": post.id in bookmarked,
        "bookmark_count": db.query(CommunityBookmark).filter_by(post_id=post.id).count(),
        "author_school": author_school,
        "same_school": bool(viewer_school and author_school and viewer_school == author_school),
        "author_profile_id": _published_profile_id(meta, post.user_id) if post.user_id else "",
    })
    return base


def _score(row, age_hours):
    engagement = row["like_count"] * 2 + row["comment_count"] * 3 + row["bookmark_count"] * 2
    extra = row.get("extra") or {}
    engagement += extra.get("joined", 0) * 3 + extra.get("total", 0)
    s = (engagement + 1) / math.pow(age_hours + 2, 0.8)
    if row.get("same_school"):
        s *= 1.5
    if row["post_type"] == "buddy" and extra.get("left", 0) > 0:
        s *= 1.3
    return s


# Early composer templates put English hashtags on posts; show and filter them in Chinese.
TAG_ALIAS = {"campuspulse": "校园日常", "studyvibes": "自习", "digitaltwin": "数字分身", "weekendplans": "周末计划", "campusmakers": "一起做点事"}


def _tag(t) -> str:
    t = str(t or "").strip().lstrip("#")
    return TAG_ALIAS.get(t.lower(), t)


def feed(token: str = "", tab: str = "recommend", tag: str = "", limit: int = 40, sort: str = ""):
    db = SessionLocal()
    try:
        viewer = _viewer(db, token)
        liked = {r[0] for r in db.query(CommunityLike.post_id).filter_by(user_id=viewer.id).all()} if viewer else set()
        bookmarked = {r[0] for r in db.query(CommunityBookmark.post_id).filter_by(user_id=viewer.id).all()} if viewer else set()
        viewer_school = _school(_profile_meta(db, viewer.id)) if viewer else ""
        q = db.query(CommunityPost).order_by(CommunityPost.created_at.desc()).limit(200)
        rows = []
        now = datetime.utcnow()
        for post in q.all():
            if post.source == "preset":  # old template posts (masked public figures, English filler) stay out of the feed
                continue
            if is_friends_only(post) and (tab != "saved" or not can_see(db, post, viewer.id if viewer else None)):
                continue
            if tag and _tag(tag) not in [_tag(t) for t in (post.tags or [])]:
                continue
            kind = post.post_type or "note"
            if tab == "buddy" and kind != "buddy":
                continue
            if tab == "poll" and kind != "poll":
                continue
            if tab == "play" and kind not in ("poll", "who"):
                continue
            if tab == "who" and kind != "who":
                continue
            row = _row(db, post, viewer, liked, bookmarked, viewer_school)
            if tab == "school" and not row["same_school"]:
                continue
            if tab == "saved" and not row["bookmarked"]:
                continue
            age = max(0.0, (now - post.created_at).total_seconds() / 3600) if post.created_at else 999
            row["_score"] = _score(row, age) if post.source != "preset" else 0.01
            rows.append(row)
        # "new" keeps the time order; otherwise ranked tabs sort by engagement and freshness
        if sort != "new" and tab in ("recommend", "school", "buddy", "poll", "who", "play"):
            rows.sort(key=lambda r: -r["_score"])
        for r in rows:
            r.pop("_score", None)
        tags = {}
        for r in rows:
            if r.get("source") == "preset":
                continue
            for t in r.get("tags") or []:
                t = _tag(t)
                if t:
                    tags[t] = tags.get(t, 0) + 1
        hot_tags = [t for t, _ in sorted(tags.items(), key=lambda kv: -kv[1])[:10]]
        return {"ok": True, "posts": rows[:limit], "hot_tags": hot_tags, "viewer_school": viewer_school}
    finally:
        db.close()


def validate_extra(kind, extra):
    extra = extra or {}
    if kind == "buddy":
        activity = extra.get("activity") if extra.get("activity") in ACTIVITIES else "其他"
        try:
            capacity = max(2, min(10, int(extra.get("capacity") or 2)))
        except (TypeError, ValueError):
            capacity = 2
        return {"activity": activity, "when": _clean(extra.get("when"), 30), "where": _clean(extra.get("where"), 30), "capacity": capacity}
    if kind == "poll":
        options = [_clean(o, 20) for o in (extra.get("options") or []) if _clean(o, 20)][:4]
        return {"options": options} if len(options) >= 2 else None
    if kind == "who":
        a, b = _clean(extra.get("A"), 140), _clean(extra.get("B"), 140)
        if not (a and b and extra.get("real_is") in ("A", "B")):
            return None
        return {"question": _clean(extra.get("question"), 60), "A": a, "B": b, "real_is": extra["real_is"]}
    if kind == "link":
        url = str(extra.get("url") or "").strip()
        if not re.match(r"^https?://", url):
            return None
        thumb = str(extra.get("thumbnail") or "").strip()
        return {"url": url[:500], "title": _clean(extra.get("title"), 120), "summary": _clean(extra.get("summary"), 200),
                "thumbnail": thumb[:500] if thumb.startswith("https://") else "", "domain": _clean(urlparse(url).hostname, 60)}
    return {}


def create(user_id, kind, title, body, tags, image_url, extra, visibility="public"):
    if kind not in TYPES:
        kind = "note"
    extra = validate_extra(kind, extra)
    if extra is None:
        return None, "bad_extra"
    if visibility == "friends":
        extra = {**extra, "vis": "friends"}
    tags = [_clean(t, 16).lstrip("#") for t in (tags or []) if _clean(t, 16)][:5]
    body = _clean(body, 1200) or _clean(title, 40) or (extra or {}).get("title", "")
    if not body:
        return None, "empty"
    db = SessionLocal()
    try:  # gentle flood control: at most 12 posts per hour per person
        from datetime import timedelta
        recent = db.query(CommunityPost).filter(CommunityPost.user_id == user_id,
                                                CommunityPost.created_at > datetime.utcnow() - timedelta(hours=1)).count()
    finally:
        db.close()
    if recent >= 12:
        return None, "too_many"
    row = cs.create_community_post(user_id, body, tags=tags, image_url=image_url or None)
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=row["id"]).first()
        post.post_type = kind
        post.title = _clean(title, 40) or None
        post.extra = extra
        db.commit()
        viewer = db.query(User).filter_by(id=user_id).first()
        return _row(db, post, viewer, set(), set(), _school(_profile_meta(db, user_id))), None
    finally:
        db.close()


def vote(user_id, post_id, option):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        kind = (post.post_type or "note") if post else ""
        if kind not in ("poll", "who"):
            return None
        options = (post.extra or {}).get("options") or [] if kind == "poll" else ["A", "B"]
        if not (0 <= option < len(options)):
            return None
        row = db.query(CommunityPollVote).filter_by(post_id=post_id, user_id=user_id).first()
        if kind == "who" and (row or post.user_id == user_id):  # one guess, and not on your own post
            return _extra_for_view(db, post, user_id)
        if row:
            row.option_index = option
        else:
            db.add(CommunityPollVote(post_id=post_id, user_id=user_id, option_index=option))
        db.commit()
        return _extra_for_view(db, post, user_id)
    finally:
        db.close()


def join(user_id, post_id):
    """Join a buddy post; the author gets a friend request so the two can talk."""
    import crud

    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post or (post.post_type or "note") != "buddy" or not post.user_id:
            return None, "not_found"
        if post.user_id == user_id:
            return None, "own_post"
        if db.query(CommunityBuddyJoin).filter_by(post_id=post_id, user_id=user_id).first():
            return _extra_for_view(db, post, user_id), None
        info = _extra_for_view(db, post, user_id)
        if info["left"] <= 0:
            return None, "full"
        db.add(CommunityBuddyJoin(post_id=post_id, user_id=user_id))
        db.commit()
        author_meta = _profile_meta(db, post.user_id)
        result = _extra_for_view(db, post, user_id)
    finally:
        db.close()
    try:
        crud.create_friend_request(user_id, post.user_id, _published_profile_id(author_meta, post.user_id) or f"user-{post.user_id}",
                                   f"我想加入你的「{info['activity']}」：{(post.title or post.body or '')[:30]}")
    except Exception:
        pass
    return result, None


def toggle_bookmark(user_id, post_id):
    db = SessionLocal()
    try:
        if not db.query(CommunityPost).filter_by(id=post_id).first():
            return None
        row = db.query(CommunityBookmark).filter_by(post_id=post_id, user_id=user_id).first()
        if row:
            db.delete(row)
            state = False
        else:
            db.add(CommunityBookmark(post_id=post_id, user_id=user_id))
            state = True
        db.commit()
        return {"bookmarked": state, "count": db.query(CommunityBookmark).filter_by(post_id=post_id).count()}
    finally:
        db.close()


# ---------------- link preview (SSRF-safe) ----------------
_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"


def _public_host(url: str) -> bool:
    try:
        u = urlparse(url)
        if u.scheme not in ("http", "https") or not u.hostname:
            return False
        port = u.port or (443 if u.scheme == "https" else 80)
        if port not in (80, 443):
            return False
        for info in socket.getaddrinfo(u.hostname, port, proto=socket.IPPROTO_TCP):
            ip = ipaddress.ip_address(info[4][0])
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
                return False
        return True
    except Exception:
        return False


def _meta(html: str, *names):
    for n in names:
        m = re.search(r'<meta[^>]+(?:property|name)=["\']%s["\'][^>]*content=["\']([^"\']+)' % re.escape(n), html, re.I) or \
            re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]*(?:property|name)=["\']%s["\']' % re.escape(n), html, re.I)
        if m:
            return m.group(1)
    return ""


def _zhihu_cached(url: str) -> Optional[dict]:
    """Zhihu blocks scrapers; use what the hot list / search caches already know about this link."""
    m = re.search(r"/question/(\d+)|/p/(\d+)", url)
    if not m:
        return None
    key = m.group(1) or m.group(2)
    pools = []
    try:
        from routes import zhihu as zr
        pools.append(((zr._cache.get("payload") or {}).get("items") or []))
    except Exception:
        pass
    try:
        import zhihu_reco
        for hit in zhihu_reco._search_cache.values():
            pools.append(hit.get("items") or [])
    except Exception:
        pass
    for pool in pools:
        for item in pool:
            if key in (item.get("url") or ""):
                return {"title": item.get("title", ""), "summary": item.get("summary", ""), "thumbnail": item.get("thumbnail", "")}
    return None


async def link_preview(url: str) -> dict:
    url = (url or "").strip()
    if not re.match(r"^https?://", url) or len(url) > 500:
        return {"ok": False, "reason": "bad_url"}
    host = urlparse(url).hostname or ""
    result = {"url": url, "domain": host, "title": "", "summary": "", "thumbnail": ""}
    if host.endswith("zhihu.com"):
        cached = _zhihu_cached(url)
        if cached:
            result.update(cached)
    if not result["title"]:
        current = url
        try:
            async with httpx.AsyncClient(timeout=5.0, follow_redirects=False, headers={"User-Agent": _UA}) as client:
                for _ in range(3):
                    if not await asyncio.to_thread(_public_host, current):
                        return {"ok": False, "reason": "blocked"}
                    res = await client.get(current)
                    if res.status_code in (301, 302, 303, 307, 308) and res.headers.get("location"):
                        current = urljoin(current, res.headers["location"])
                        continue
                    break
                if res.status_code == 200 and "html" in res.headers.get("content-type", ""):
                    html = res.text[:300000]
                    title = _meta(html, "og:title", "twitter:title")
                    if not title:
                        m = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
                        title = m.group(1) if m else ""
                    title = _html.unescape(title)
                    result["title"] = _clean(re.sub(r"\s*[-|–—]\s*知乎\s*$", "", title), 120)
                    result["summary"] = _clean(_html.unescape(_meta(html, "og:description", "description", "twitter:description")), 200)
                    image = _meta(html, "og:image", "twitter:image")
                    if image:
                        image = urljoin(current, image)
                        result["thumbnail"] = image if image.startswith("https://") else ""
        except Exception:
            pass
    if not result["title"]:  # the site would not tell us; the user writes the title
        result["needs_title"] = True
    return {"ok": True, **result}


async def twin_draft(user_id: int, kind: str, hint: str) -> Optional[dict]:
    """The user's twin drafts a post in their voice; the user edits and publishes it themselves."""
    import distillation
    from zhihu_reco import _llm, _parse_json

    system = distillation.build_plaza_twin_system_prompt(user_id, "zhHans", adaptive_lang=False)
    kind_note = {"buddy": "一条「找搭子」帖：说清想约什么、什么氛围、希望什么样的人", "poll": "一条投票帖的引子：抛一个有趣的二选一问题",
                 "link": "转发一条链接时写的看法：为什么值得看、你自己怎么想",
                 "note": "一条校园生活小笔记"}.get(kind, "一条校园生活小笔记")
    extra_field = ',"options":["",""]' if kind == "poll" else ""
    prompt = (
        f"用你本人的口吻写{kind_note}。" + (f"主题提示：{hint}。" if hint else "主题从你最近在意的事里挑。")
        + '\n要求：标题不超过 18 字、有点小红书感但别浮夸；正文 2 到 4 句，口语化、具体、真实，不超过 120 字；给 2 个话题标签（不带 #）。'
        + ("投票选项 2 到 3 个，每个不超过 10 字。" if kind == "poll" else "")
        + '只输出 JSON：{"title":"...","body":"...","tags":["",""]' + extra_field + '}'
    )
    try:
        data = _parse_json(await _llm(system, prompt, max_tokens=300))
        return {"title": _clean(data.get("title"), 40), "body": _clean(data.get("body"), 400),
                "tags": [_clean(t, 16).lstrip("#") for t in (re.split(r"[\s,，、#]+", data["tags"]) if isinstance(data.get("tags"), str) else (data.get("tags") or [])) if _clean(t, 16).lstrip("#")][:3],
                "options": [_clean(o, 20) for o in (data.get("options") or []) if _clean(o, 20)][:4]}
    except Exception:
        return None


# ---------------- friends circle (moments) ----------------
def friend_ids(db, user_id):
    """Accepted friends of a user."""
    from models import FriendRequest
    if not user_id:
        return set()
    rows = db.query(FriendRequest.from_user_id, FriendRequest.to_user_id).filter(
        ((FriendRequest.from_user_id == user_id) | (FriendRequest.to_user_id == user_id)) & (FriendRequest.status == "accepted")).all()
    return {b if a == user_id else a for a, b in rows} - {user_id}


def is_friends_only(post):
    return (post.extra or {}).get("vis") == "friends"


def can_see(db, post, viewer_id):
    if not is_friends_only(post):
        return True
    if not viewer_id:
        return False
    return post.user_id == viewer_id or post.user_id in friend_ids(db, viewer_id)


def visible_to(post_id, token):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return True  # let the caller report not_found
        viewer = _viewer(db, token)
        return can_see(db, post, viewer.id if viewer else None)
    finally:
        db.close()


def _display_name(db, uid, cache):
    if uid not in cache:
        name = cs._public_user_summary(db, uid).get("name") or ""
        cache[uid] = "同学" if not name or name == "Campus Twin" else name
    return cache[uid]


def _resonance(db, me, friends, name_of, profile_of, limit=4):
    """Stance pairs: me and a friend answered the same topic. Same side or opposite sides, both make a good opener."""
    if not friends:
        return []
    mine = {s.topic_key: s for s in db.query(UserStance).filter_by(user_id=me).all()}
    if not mine:
        return []
    theirs = db.query(UserStance).filter(UserStance.user_id.in_(list(friends)), UserStance.topic_key.in_(list(mine))).all()
    topics = {t.topic_key: t for t in db.query(StanceTopic).filter(StanceTopic.topic_key.in_(list(mine))).all()}
    groups = {}
    for s in sorted(theirs, key=lambda x: x.created_at or datetime.min, reverse=True):
        if s.topic_key in topics:  # one card per topic and side: friends on my side together, one friend on the other side
            groups.setdefault((s.topic_key, s.option_index == mine[s.topic_key].option_index), []).append(s)
    out = []
    for (key, same), rows in groups.items():
        t = topics[key]
        m = mine[key]
        opts = t.options or []

        def label(i):
            o = opts[i] if isinstance(i, int) and 0 <= i < len(opts) else ""
            return str(o.get("label") if isinstance(o, dict) else o)[:30]
        first = rows[0]
        at = max([d for d in (first.created_at, m.created_at) if d] or [datetime.utcnow()])
        out.append({"kind": "sync", "at": cs._iso_utc(at), "sync": {
            "friend_id": first.user_id, "friend": name_of(first.user_id), "friend_profile_id": profile_of(first.user_id),
            "others": [name_of(r.user_id) for r in rows[1:4]] if same else [],
            "question": t.question or "", "same": same, "mine": label(m.option_index), "theirs": label(first.option_index)}})
    out.sort(key=lambda x: x["at"], reverse=True)
    return out[:limit]


def moments(token: str = "", limit: int = 40):
    """Posts by me and my friends (public and friends-only), newest first, with likes and comments
    from inside the circle only, plus resonance cards."""
    import crud
    db = SessionLocal()
    try:
        viewer = _viewer(db, token)
        if not viewer:
            return {"ok": False, "reason": "auth_required"}
        friends = friend_ids(db, viewer.id)
        circle = friends | {viewer.id}
        liked = {r[0] for r in db.query(CommunityLike.post_id).filter_by(user_id=viewer.id).all()}
        bookmarked = {r[0] for r in db.query(CommunityBookmark.post_id).filter_by(user_id=viewer.id).all()}
        viewer_school = _school(_profile_meta(db, viewer.id))
        names = {}
        name_of = lambda uid: _display_name(db, uid, names)
        profiles = {}

        def profile_of(uid):
            if uid not in profiles:
                profiles[uid] = crud._public_user_summary(uid).get("profile_id") or f"user-{uid}"
            return profiles[uid]
        posts = (db.query(CommunityPost).filter(CommunityPost.user_id.in_(list(circle)), CommunityPost.source == "user")
                 .order_by(CommunityPost.created_at.desc()).limit(limit).all())
        items = []
        for post in posts:
            row = _row(db, post, viewer, liked, bookmarked, viewer_school)
            row.pop("preview_comments", None)
            row["author"]["name"] = name_of(post.user_id)
            likers = [u for (u,) in db.query(CommunityLike.user_id).filter_by(post_id=post.id).order_by(CommunityLike.id).all()]
            row["likers"] = [name_of(u) for u in likers if u in circle][:24]
            comments = db.query(CommunityComment).filter_by(post_id=post.id).order_by(CommunityComment.created_at.asc()).limit(60).all()
            row["circle_comments"] = [{"id": c.id, "name": cs._comment_row(db, c)["author"].get("name") if (c.author_type or "user") != "user" else name_of(c.user_id),
                                       "body": c.body or "", "mine": c.user_id == viewer.id and (c.author_type or "user") == "user"}
                                      for c in comments if c.user_id in circle]
            items.append({"kind": "post", "at": row.get("created_at") or "", "post": row})
        items += _resonance(db, viewer.id, friends, name_of, profile_of)
        items.sort(key=lambda it: it["at"] or "", reverse=True)
        friend_rows = []
        for fid in friends:
            summary = cs._public_user_summary(db, fid)
            friend_rows.append({"user_id": fid, "profile_id": profile_of(fid), "name": name_of(fid),
                                "avatar": summary.get("avatar") if summary.get("name") != "Campus Twin" else "",
                                "school": _school(_profile_meta(db, fid))})
        friend_rows.sort(key=lambda f: f["name"])
        me = cs._public_user_summary(db, viewer.id)
        return {"ok": True, "items": items, "friends": friend_rows,
                "me": {"name": name_of(viewer.id), "avatar": me.get("avatar") if me.get("name") != "Campus Twin" else "", "school": viewer_school}}
    finally:
        db.close()


def who_examples(user_id: int, limit: int = 4) -> list:
    """The author's own earlier answers in 谁是本人 posts: style references for the twin."""
    db = SessionLocal()
    try:
        rows = (db.query(CommunityPost.extra).filter(CommunityPost.user_id == user_id, CommunityPost.post_type == "who")
                .order_by(CommunityPost.created_at.desc()).limit(limit).all())
        out = []
        for (x,) in rows:
            x = x or {}
            real = x.get(x.get("real_is") or "")
            if real:
                out.append(real)
        return list(reversed(out))
    finally:
        db.close()
