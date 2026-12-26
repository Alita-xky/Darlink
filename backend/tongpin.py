"""同频 (being on the same wavelength): the daily shared questions, the twin's guess, people on your side,
today's closest match and best debating partner, plaza agreement rates, buddy nudges and search.

Everyone gets the same three light questions a day, so answers overlap and agreement between two people
can be measured. Before you answer, your twin guesses your pick; its hit rate says how well it knows you."""
import asyncio
import hashlib
import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from db import SessionLocal
from models import CommunityBuddyJoin, CommunityPost, StanceTopic, User, UserProfile, UserStance

BJ = timezone(timedelta(hours=8))
PER_DAY = 3

# light, everyday questions that split people roughly in half and say something about them
FUN = [
    ("早八和晚课，你选哪个？", ["早八，早起早结束", "晚课，睡到自然醒"]),
    ("豆花你吃甜的还是咸的？", ["甜豆花", "咸豆花", "都不吃"]),
    ("期末周你在哪复习效率最高？", ["图书馆", "宿舍", "咖啡店或空教室"]),
    ("出去旅行，你是哪一派？", ["特种兵，一天八个景点", "躺平派，慢慢逛"]),
    ("朋友迟到二十分钟，你会？", ["直接说出来", "算了，心里记一笔", "完全不在意"]),
    ("在群聊里你通常是？", ["话最多的那个", "偶尔冒个泡", "只看不说"]),
    ("理想的周末是？", ["约人出门", "宅着充电", "一个人去探店"]),
    ("小组作业里你一般是？", ["主动当组长", "埋头干活", "负责做 PPT"]),
    ("喜欢的人发来消息，你会？", ["秒回", "故意等一会儿再回"]),
    ("选课最看重什么？", ["给分好", "老师讲得好", "时间合适"]),
    ("吃火锅必点哪个？", ["毛肚", "虾滑", "肥牛"]),
    ("手机电量低于多少你会慌？", ["50% 就开始慌", "20% 再说", "关机也无所谓"]),
    ("考试前一晚你会？", ["熬夜抱佛脚", "早睡保状态"]),
    ("看电影你更喜欢？", ["去电影院", "宿舍投屏"]),
    ("喜欢的歌手开演唱会，你会熬夜抢票吗？", ["会，这是信仰", "随缘", "不会"]),
    ("用 AI 帮忙写作业，你怎么看？", ["工具而已，该用就用", "会让人变懒"]),
    ("毕业后更想去哪？", ["一线大城市", "回家乡", "还没想好"]),
    ("室友作息和你相反，你会？", ["直接沟通", "默默戴耳塞", "申请换宿舍"]),
    ("奶茶你一般点？", ["全糖才快乐", "少糖或无糖", "不喝奶茶"]),
    ("明天突然放假一天，你会？", ["睡到中午", "约朋友出去", "赶 DDL"]),
    ("你相信一见钟情吗？", ["相信", "不信，日久生情"]),
    ("看书你更喜欢？", ["纸质书", "电子书", "听书"]),
    ("你更怕哪一个？", ["无聊", "麻烦"]),
    ("运动你更喜欢？", ["一个人跑步健身", "约人打球"]),
    ("和朋友拍照时你是？", ["负责拍的", "负责被拍的", "都不爱拍"]),
    ("和好朋友闹别扭，你会？", ["当天就说开", "冷静几天再说"]),
    ("选专业更看重？", ["兴趣", "就业"]),
    ("社团招新你会？", ["报一堆再说", "精挑一个", "一个都不报"]),
    ("深夜 emo 的时候你会？", ["找人聊聊", "自己消化"]),
    ("做决定时你更靠？", ["直觉", "列利弊清单"]),
    ("食堂和外卖，你更常吃？", ["食堂", "外卖"]),
    ("早上起床你需要几个闹钟？", ["一个就醒", "三个起步", "不定闹钟"]),
    ("你的桌面通常是？", ["整整齐齐", "乱中有序", "乱"]),
    ("周末去爬山还是去看展？", ["爬山", "看展"]),
    ("你会主动给不熟的同学发第一条消息吗？", ["会", "看情况", "不会，等对方先说"]),
    ("一个人吃火锅，你可以吗？", ["完全可以", "有点尴尬", "绝对不行"]),
]


def topic_key(question: str) -> str:
    return "fun-" + hashlib.md5(question.encode("utf-8")).hexdigest()[:14]


def today() -> str:
    return datetime.now(BJ).strftime("%Y-%m-%d")


def _day_index(day: str) -> int:
    return (datetime.strptime(day, "%Y-%m-%d").date() - datetime(2026, 1, 1).date()).days


def ensure_topics() -> None:
    db = SessionLocal()
    try:
        have = {r[0] for r in db.query(StanceTopic.topic_key).filter(StanceTopic.topic_key.like("fun-%")).all()}
        for q, opts in FUN:
            key = topic_key(q)
            if key not in have:
                db.add(StanceTopic(topic_key=key, question=q, background="", options=opts, category="fun", debatable=True))
        db.commit()
    finally:
        db.close()


def daily_topics(day: Optional[str] = None) -> List[dict]:
    day = day or today()
    start = (_day_index(day) * PER_DAY) % len(FUN)
    picked = [FUN[(start + i) % len(FUN)] for i in range(PER_DAY)]
    return [{"topic_key": topic_key(q), "question": q, "options": opts} for q, opts in picked]


# ---------------- per-user state (profile meta "tongpin") ----------------
def _state(db, user_id) -> tuple:
    prof = db.query(UserProfile).filter_by(user_id=user_id).first()
    if not prof:
        prof = UserProfile(user_id=user_id, profile_text="", vector=None, meta={})
        db.add(prof)
        db.flush()
    meta = dict(prof.meta or {})
    return prof, meta, dict(meta.get("tongpin") or {})


def _save_state(db, prof, meta, st) -> None:
    meta["tongpin"] = st
    prof.meta = meta
    db.commit()


def status(user_id: int) -> dict:
    day = today()
    db = SessionLocal()
    try:
        _prof, _meta, st = _state(db, user_id)
        keys = [t["topic_key"] for t in daily_topics(day)]
        answered = {k for (k,) in db.query(UserStance.topic_key).filter(UserStance.user_id == user_id, UserStance.topic_key.in_(keys)).all()}
        streak = st.get("streak", 0) if st.get("last_day") in (day, _yesterday(day)) else 0
        return {"day": day, "done": len(answered), "total": len(keys), "streak": streak,
                "hits": st.get("hits", 0), "guesses": st.get("guessed", 0)}
    finally:
        db.close()


def _yesterday(day: str) -> str:
    return (datetime.strptime(day, "%Y-%m-%d") - timedelta(days=1)).strftime("%Y-%m-%d")


# ---------------- the twin guesses first ----------------
_guess_tasks: Dict[tuple, asyncio.Task] = {}


async def _make_guesses(user_id: int, day: str, topics: List[dict]) -> Dict[str, dict]:
    import distillation
    from llm_light import llm as _llm, parse_json as _parse_json

    try:
        system = distillation.build_plaza_twin_system_prompt(user_id, "zhHans", adaptive_lang=False)
    except Exception:
        system = "你是一个大学生。"
    lines = "\n".join(f'{i + 1}. [{t["topic_key"]}] {t["question"]} 选项：' + " / ".join(f"{j}={o}" for j, o in enumerate(t["options"]))
                      for i, t in enumerate(topics))
    prompt = ("下面是今天的几道选择题。按你本人的真实性格和习惯各选一个（你了解的自己就照实选，不确定就按性格推断），"
              "再用你本人的口吻说一句为什么（不超过 20 字）。\n" + lines
              + '\n只输出 JSON：{"answers":[{"key":"题目方括号里的编号","i":选项数字,"why":"一句话"}]}')
    out = {}
    try:
        data = _parse_json(await _llm(system, prompt, max_tokens=400))
        valid = {t["topic_key"]: len(t["options"]) for t in topics}
        for a in (data.get("answers") or []):
            key = str(a.get("key") or "").strip()
            try:
                i = int(a.get("i"))
            except (TypeError, ValueError):
                continue
            if key in valid and 0 <= i < valid[key]:
                out[key] = {"i": i, "why": re.sub(r"\s+", " ", str(a.get("why") or ""))[:40]}
    except Exception:
        return {}
    db = SessionLocal()
    try:
        prof, meta, st = _state(db, user_id)
        if st.get("guess_day") != day:
            st["guess_day"], st["guesses"] = day, {}
        st["guesses"].update(out)
        _save_state(db, prof, meta, st)
    finally:
        db.close()
    return out


def start_guesses(user_id: int, day: str, topics: List[dict]) -> None:
    db = SessionLocal()
    try:
        _p, _m, st = _state(db, user_id)
        have = st.get("guesses", {}) if st.get("guess_day") == day else {}
    finally:
        db.close()
    missing = [t for t in topics if t["topic_key"] not in have]
    key = (user_id, day)
    if missing and (key not in _guess_tasks or _guess_tasks[key].done() and not _guess_tasks[key].result()):
        _guess_tasks[key] = asyncio.create_task(_make_guesses(user_id, day, missing))


async def _guess_for(user_id: int, day: str, key: str) -> Optional[dict]:
    task = _guess_tasks.get((user_id, day))
    if task and not task.done():
        try:
            await asyncio.wait_for(asyncio.shield(task), timeout=12)
        except Exception:
            pass
    db = SessionLocal()
    try:
        _p, _m, st = _state(db, user_id)
        return (st.get("guesses") or {}).get(key) if st.get("guess_day") == day else None
    finally:
        db.close()


# ---------------- people ----------------
def _names(db, ids) -> Dict[int, dict]:
    import community_store as cs
    import community_v2 as v2
    out = {}
    for uid in ids:
        prof = db.query(UserProfile).filter_by(user_id=uid).first()
        meta = (prof.meta or {}) if prof else {}
        pid = v2._published_profile_id(meta, uid) if meta else ""
        summary = cs._public_user_summary(db, uid)
        name = summary.get("name") or ""
        out[uid] = {"user_id": uid, "name": "同学" if name in ("", "Campus Twin") else name, "profile_id": pid,
                    "school": v2._school(meta), "avatar": summary.get("avatar") if name not in ("", "Campus Twin") else ""}
    return out


def side_people(db, me: int, key: str, option: int, limit: int = 6) -> List[dict]:
    import community_v2 as v2
    rows = (db.query(UserStance.user_id).filter(UserStance.topic_key == key, UserStance.option_index == option, UserStance.user_id != me)
            .order_by(UserStance.created_at.desc()).limit(80).all())
    ids = [r[0] for r in rows]
    friends = v2.friend_ids(db, me)
    people = [p for p in _names(db, ids).values() if p["profile_id"]]
    my_school = v2._school(v2._profile_meta(db, me))
    people.sort(key=lambda p: (p["user_id"] not in friends, not (my_school and p["school"] == my_school)))
    for p in people:
        p["friend"] = p["user_id"] in friends
    return people[:limit]


def agreement_map(db, me: int) -> Dict[int, list]:
    """user_id -> [agree, shared] over every topic both answered."""
    rows = db.query(UserStance.user_id, UserStance.topic_key, UserStance.option_index).all()
    mine = {k: i for uid, k, i in rows if uid == me}
    agg = defaultdict(lambda: [0, 0])
    if not mine:
        return {}
    for uid, k, i in rows:
        if uid != me and k in mine:
            agg[uid][1] += 1
            agg[uid][0] += int(i == mine[k])
    return dict(agg)


def matches(user_id: int) -> dict:
    """Today's closest match and best debating partner among people with a twin on the plaza."""
    import community_v2 as v2
    db = SessionLocal()
    try:
        agg = agreement_map(db, user_id)
        info = _names(db, [u for u, (a, s) in agg.items() if s >= 2])
        pool = [(u, a, s) for u, (a, s) in agg.items() if u in info and info[u]["profile_id"]]
        if not pool:
            return {}
        friends = v2.friend_ids(db, user_id)
        best = max(pool, key=lambda x: ((x[1] + .5) / (x[2] + 1), x[2]))
        rest = [x for x in pool if x[0] != best[0]]
        rival = max(rest, key=lambda x: ((x[2] - x[1] + .5) / (x[2] + 1), x[2])) if rest else None
        if rival and rival[1] / rival[2] > .5:
            rival = None
        topics = {t.topic_key: t for t in db.query(StanceTopic).all()}
        mine = {k: i for k, i in db.query(UserStance.topic_key, UserStance.option_index).filter_by(user_id=user_id).all()}

        def card(u, a, s, same):
            theirs = {k: i for k, i in db.query(UserStance.topic_key, UserStance.option_index).filter_by(user_id=u).all()}
            ex = []
            for k, i in theirs.items():
                if k in mine and (i == mine[k]) == same and k in topics:
                    opts = topics[k].options or []
                    lab = lambda j: str(opts[j]) if 0 <= j < len(opts) else ""
                    ex.append({"question": topics[k].question, "mine": lab(mine[k]), "theirs": lab(i)})
            return {**info[u], "agree": a, "shared": s, "pct": round(100 * a / s), "friend": u in friends, "examples": ex[:3]}
        return {"best": card(*best, True), "rival": card(*rival, False) if rival else None}
    finally:
        db.close()


# ---------------- answering ----------------
async def answer(user_id: int, key: str, option: int) -> Optional[dict]:
    import stances
    result = stances.save_answer(user_id, key, option, "")
    if not result:
        return None
    day = today()
    daily = [t["topic_key"] for t in daily_topics(day)]
    guess = await _guess_for(user_id, day, key) if key in daily else None
    db = SessionLocal()
    try:
        prof, meta, st = _state(db, user_id)
        scored = set(st.get("scored") or []) if st.get("scored_day") == day else set()
        if guess and key not in scored:
            st["guessed"] = st.get("guessed", 0) + 1
            st["hits"] = st.get("hits", 0) + int(guess["i"] == option)
            scored.add(key)
            if guess["i"] != option:  # kept for distillation: where the twin misread its owner
                misses = list(st.get("misses") or [])[-11:]
                opts = result["topic"]["options"]
                misses.append({"q": result["topic"]["question"], "guess": opts[guess["i"]], "actual": opts[option]})
                st["misses"] = misses
        st["scored_day"], st["scored"] = day, sorted(scored)
        if key in daily and st.get("last_day") != day:
            st["streak"] = st.get("streak", 0) + 1 if st.get("last_day") == _yesterday(day) else 1
            st["last_day"] = day
        _save_state(db, prof, meta, st)
        people = side_people(db, user_id, key, option)
        done = db.query(UserStance).filter(UserStance.user_id == user_id, UserStance.topic_key.in_(daily)).count()
    finally:
        db.close()
    out = {**result, "mine": option, "guess": {**guess, "hit": guess["i"] == option} if guess else None,
           "side": people, "done": done, "total": len(daily), **{k: v for k, v in status(user_id).items() if k in ("streak", "hits", "guesses")}}
    if done >= len(daily):
        out["match"] = matches(user_id)
    return out


def today_payload(user_id: int) -> dict:
    import stances
    ensure_topics()
    day = today()
    topics = daily_topics(day)
    db = SessionLocal()
    try:
        mine = {k: i for k, i in db.query(UserStance.topic_key, UserStance.option_index)
                .filter(UserStance.user_id == user_id, UserStance.topic_key.in_([t["topic_key"] for t in topics])).all()}
    finally:
        db.close()
    for t in topics:
        t["answered"] = mine.get(t["topic_key"])
        if t["answered"] is not None:
            t["dist"] = stances.distribution(t["topic_key"], t["options"])
    start_guesses(user_id, day, [t for t in topics if t["answered"] is None])
    st = status(user_id)
    return {"topics": topics, **st, "match": matches(user_id) if st["done"] >= st["total"] else None}


def misses_lines(user_id: int) -> List[str]:
    """For distillation: questions where the twin guessed its owner wrong."""
    db = SessionLocal()
    try:
        _p, _m, st = _state(db, user_id)
        return [f"[分身猜错] 「{m['q']}」分身以为我会选「{m['guess']}」，其实我选「{m['actual']}」" for m in (st.get("misses") or [])[-6:]]
    finally:
        db.close()


# ---------------- plaza: how close each card is to the viewer ----------------
def plaza_annotations(viewer_id: int, user_ids: List[int]) -> Dict[int, dict]:
    import matching
    db = SessionLocal()
    try:
        agg = agreement_map(db, viewer_id)
        vmeta = (db.query(UserProfile).filter_by(user_id=viewer_id).first() or UserProfile(meta={})).meta or {}
        mine = matching._collect_interests(vmeta)
        out = {}
        for uid in set(user_ids):
            prof = db.query(UserProfile).filter_by(user_id=uid).first()
            tags = matching.shared_tags(mine, matching._collect_interests((prof.meta or {}) if prof else {}))
            a, s = agg.get(uid, [0, 0])
            out[uid] = {"tongpin": {"agree": a, "shared": s, "pct": round(100 * a / s)} if s else None, "shared_tags": tags[:3]}
        return out
    finally:
        db.close()


# ---------------- buddy nudges ----------------
def buddy_nudges(user_id: int, limit: int = 3) -> dict:
    """Open buddy posts that fit this user: shared interests, same school, or a friend asking."""
    import community_v2 as v2
    import matching
    db = SessionLocal()
    try:
        prof, meta, st = _state(db, user_id)
        dismissed = set(st.get("dismissed") or [])
        seen = set(st.get("seen") or [])
        mine = matching._collect_interests(meta)
        my_school = v2._school(meta)
        friends = v2.friend_ids(db, user_id)
        joined = {r[0] for r in db.query(CommunityBuddyJoin.post_id).filter_by(user_id=user_id).all()}
        since = datetime.utcnow() - timedelta(days=10)
        posts = (db.query(CommunityPost).filter(CommunityPost.post_type == "buddy", CommunityPost.created_at > since,
                                                CommunityPost.user_id != user_id).order_by(CommunityPost.created_at.desc()).limit(60).all())
        items = []
        for post in posts:
            if post.id in dismissed or post.id in joined or not v2.can_see(db, post, user_id):
                continue
            extra = v2._extra_for_view(db, post, user_id)
            if extra.get("left", 0) <= 0:
                continue
            words = set(str(t).lstrip("#") for t in (post.tags or [])) | {str(extra.get("activity") or "").replace("约", "")}
            text = f"{post.title or ''} {post.body or ''}"
            hits = sorted({m for m in mine if not m.isascii() and (any(matching._tags_close(m, w) for w in words if w) or m in text)}, key=len)
            author = v2._profile_meta(db, post.user_id)
            same_school = bool(my_school and v2._school(author) == my_school)
            friend = post.user_id in friends
            score = 2 * len(hits) + (1.5 if friend else 0) + (1 if same_school else 0)
            if score <= 0:
                continue
            reason = (f"你也喜欢「{hits[0]}」" if hits else "") or ("好友发起的" if friend else "同校同学发起的")
            if hits and same_school:
                reason += " · 同校"
            items.append({"post_id": post.id, "title": post.title or (post.body or "")[:24], "activity": extra.get("activity"),
                          "when": extra.get("when"), "where": extra.get("where"), "left": extra.get("left"),
                          "author": _names(db, [post.user_id])[post.user_id]["name"], "reason": reason,
                          "new": post.id not in seen, "_s": score, "_t": post.created_at})
        items.sort(key=lambda x: (-x["_s"], -(x["_t"].timestamp() if x["_t"] else 0)))
        for x in items:
            x.pop("_s"), x.pop("_t")
        return {"items": items[:limit], "unseen": sum(1 for x in items[:limit] if x["new"])}
    finally:
        db.close()


def nudge_mark(user_id: int, post_ids: List[int], field: str) -> None:
    db = SessionLocal()
    try:
        prof, meta, st = _state(db, user_id)
        st[field] = sorted(set(st.get(field) or []) | {int(i) for i in post_ids})[-200:]
        _save_state(db, prof, meta, st)
    finally:
        db.close()


# ---------------- search ----------------
def _hit(q: str, *texts) -> bool:
    return any(q in str(t or "").lower() for t in texts)


def search(q: str, viewer: Optional[User], limit: int = 20) -> dict:
    import community_v2 as v2
    import crud
    q = (q or "").strip().lower()[:30]
    if not q:
        return {"people": [], "posts": [], "tags": []}
    db = SessionLocal()
    try:
        viewer_id = viewer.id if viewer else None
        people, seen = [], set()
        for item in crud.list_published_plaza_users(200):
            uid = item["user_id"]
            if uid == viewer_id or uid in seen:
                continue
            listing = item["listing"] or {}
            card = listing.get("public_card") or {}
            ob = item["onboarding"] or {}
            qn = ob.get("questionnaire") or {}
            if _hit(q, card.get("name"), card.get("title"), card.get("body"), " ".join(card.get("tags") or []),
                    qn.get("school"), qn.get("majorDirection"), qn.get("interests"), ob.get("twinName")):
                seen.add(uid)
                people.append({"profile_id": listing.get("profile_id") or f"user-{uid}", "name": card.get("name") or ob.get("twinName") or "同学",
                               "title": card.get("title") or "", "school": qn.get("school") or "", "tags": (card.get("tags") or [])[:3],
                               "colors": card.get("colors") or ["#6f5092", "#fcaad6"], "avatar": card.get("avatar") or ""})
        posts, tags = [], {}
        liked = set()
        viewer_school = v2._school(v2._profile_meta(db, viewer_id)) if viewer_id else ""
        for post in db.query(CommunityPost).filter(CommunityPost.source == "user").order_by(CommunityPost.created_at.desc()).limit(400).all():
            ptags = [str(t).lstrip("#") for t in (post.tags or [])]
            if not _hit(q, post.title, post.body, " ".join(ptags), (post.extra or {}).get("title"), (post.extra or {}).get("activity")):
                continue
            if not v2.can_see(db, post, viewer_id):
                continue
            for t in ptags:
                if q in t.lower():
                    tags[t] = tags.get(t, 0) + 1
            if len(posts) < limit:
                row = v2._row(db, post, viewer, liked, set(), viewer_school)
                row.pop("preview_comments", None)
                posts.append(row)
        return {"people": people[:8], "posts": posts, "tags": sorted(tags, key=lambda t: -tags[t])[:6]}
    finally:
        db.close()
