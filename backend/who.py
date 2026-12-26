"""谁是本人 (Who's the real one?): a live stage game.

A student on stage answers a question on their phone; their distilled twin answers the same question, knowing only
the question and roughly how long the real answer is. The big screen shows both as A and B, the audience votes on
their phones, and the host reveals which one the person wrote. Earlier real answers in the same session are given to
the twin as style references, so it gets closer round by round.

Everything is in memory: rooms, audience guests and answers are never written to the database.
"""
import asyncio
import random
import re
import secrets
import time
from typing import Dict, List, Optional

ROOMS: Dict[str, dict] = {}

QUESTIONS = [
    "室友凌晨两点还在打游戏，你会怎么跟他说？",
    "暗恋的人突然发来一句「在吗」，你回什么？",
    "用一句话介绍你自己。",
    "期末周凌晨三点，你一般在干嘛？",
    "朋友找你借 500 块，你怎么回？",
    "食堂阿姨手一抖只给了半勺菜，你心里在想什么？",
    "导师说「你这个想法很有意思」，你心里怎么理解？",
    "周末突然没安排了，你第一反应想干嘛？",
    "有人发来「你最近好像变了」，你回什么？",
    "你妈问「有对象了吗」，你怎么答？",
    "小组作业有人一直不干活，你在群里怎么说？",
    "如果明天突然放一天假，你打算怎么过？",
]


def _clean(text, limit):
    return re.sub(r"\s+", " ", str(text or "")).strip()[:limit]


def _norm(text: str) -> str:
    """Strip the tells that are not about voice: surrounding quotes, spacing, one trailing full stop."""
    t = _clean(text, 120).strip("“”\"'「」 ")
    return re.sub(r"[。.]$", "", t)


def create_room() -> dict:
    code = f"{random.randint(1000, 9999)}"
    while code in ROOMS:
        code = f"{random.randint(1000, 9999)}"
    room = {"code": code, "host_key": secrets.token_urlsafe(9), "created": time.time(), "phase": "lobby",
            "players": {}, "audience": {}, "round": None, "history": [], "used": [], "turn": 0}
    ROOMS[code] = room
    for old in [c for c, r in ROOMS.items() if time.time() - r["created"] > 12 * 3600]:
        ROOMS.pop(old, None)
    return room


def get_room(code: str) -> Optional[dict]:
    return ROOMS.get((code or "").strip())


def join_audience(room: dict, nickname: str) -> dict:
    gid = secrets.token_urlsafe(10)
    room["audience"][gid] = {"id": gid, "name": _clean(nickname, 12) or f"观众{len(room['audience']) + 1}", "score": 0,
                             "joined": time.time()}
    return room["audience"][gid]


def join_player(room: dict, user_id: int) -> dict:
    import community_store as cs
    from db import SessionLocal
    for p in room["players"].values():
        if p["user_id"] == user_id:
            return p
    db = SessionLocal()
    try:
        name = cs._public_user_summary(db, user_id).get("name") or ""
    finally:
        db.close()
    pid = secrets.token_urlsafe(10)
    room["players"][pid] = {"id": pid, "user_id": user_id, "name": "同学" if name in ("", "Campus Twin") else name,
                            "examples": [], "fooled": 0, "votes": 0, "rounds": 0}
    return room["players"][pid]


def next_round(room: dict, question: str = "") -> Optional[dict]:
    players = list(room["players"].values())
    if not players:
        return None
    player = players[room["turn"] % len(players)]
    room["turn"] += 1
    question = _clean(question, 60)
    if not question:
        fresh = [q for q in QUESTIONS if q not in room["used"]] or QUESTIONS
        question = random.choice(fresh)
    room["used"].append(question)
    room["round"] = {"no": len(room["history"]) + 1, "player_id": player["id"], "question": question, "real": "",
                     "twin": "", "real_is": random.choice("AB"), "votes": {}, "error": ""}
    room["phase"] = "asking"
    return room["round"]


async def _twin_answer(user_id: int, question: str, length: int, examples: List[str]) -> str:
    import distillation
    from llm_light import llm as _llm
    try:
        system = distillation.build_plaza_twin_system_prompt(user_id, "zhHans", adaptive_lang=False)
    except Exception:
        system = "你是一个大学生。"
    lo, hi = max(3, int(length * 0.75)), max(8, int(length * 1.25) + 2)
    style = ""
    if examples:
        style = ("\n你本人今天在别的题上真实打出来的回复（只学语气、长短、标点和用词习惯，不要照抄内容）：\n"
                 + "\n".join(f"- {e}" for e in examples[-4:]))
    prompt = (f"朋友在微信上问你：{question}\n"
              "用你自己平时打字的样子回一条。像真人随手打的：口语、可以不完整、可以不加标点；不要书面语，不要说教，"
              f"不要提自己是分身或 AI。长度 {lo} 到 {hi} 个字。只输出这条消息本身。" + style)
    for _ in range(2):
        try:
            text = await asyncio.wait_for(_llm(system, prompt, max_tokens=120), timeout=20)
            text = _norm(str(text).split("\n")[0])
            if text:
                return text[:hi + 8]
        except Exception:
            continue
    return ""


async def player_answer(room: dict, pid: str, text: str) -> Optional[dict]:
    rnd = room["round"]
    player = room["players"].get(pid)
    if not rnd or room["phase"] != "asking" or not player or rnd["player_id"] != pid or rnd["real"]:
        return None
    real = _norm(text)
    if not real:
        return None
    rnd["real"] = real
    room["phase"] = "imitating"
    twin = await _twin_answer(player["user_id"], rnd["question"], len(real), player["examples"])
    player["examples"].append(real)
    if not twin:
        rnd["error"] = "twin_failed"
        room["phase"] = "asking"
        rnd["real"] = ""
        return None
    rnd["twin"] = twin
    room["phase"] = "guessing"
    return rnd


def vote(room: dict, gid: str, choice: str) -> bool:
    if room["phase"] != "guessing" or gid not in room["audience"] or choice not in ("A", "B"):
        return False
    room["round"]["votes"][gid] = choice
    return True


def reveal(room: dict) -> None:
    rnd = room["round"]
    if not rnd or room["phase"] != "guessing":
        return
    room["phase"] = "reveal"
    right = rnd["real_is"]
    for gid, choice in rnd["votes"].items():
        if choice == right and gid in room["audience"]:
            room["audience"][gid]["score"] += 1
    player = room["players"].get(rnd["player_id"])
    fooled = sum(1 for c in rnd["votes"].values() if c != right)
    if player:
        player["rounds"] += 1
        player["fooled"] += fooled
        player["votes"] += len(rnd["votes"])
    room["history"].append({"question": rnd["question"], "player": player["name"] if player else "",
                            "fooled": fooled, "votes": len(rnd["votes"])})


def public_state(room: dict, guest: str = "") -> dict:
    rnd = room["round"]
    phase = room["phase"]
    player = room["players"].get(rnd["player_id"]) if rnd else None
    out = {"ok": True, "room": room["code"], "phase": phase, "audience": len(room["audience"]),
           "players": [{"name": p["name"], "rounds": p["rounds"],
                        "fooled_pct": round(100 * p["fooled"] / p["votes"]) if p["votes"] else None} for p in room["players"].values()],
           "round": None, "me": None}
    if rnd:
        r = {"no": rnd["no"], "question": rnd["question"], "player": player["name"] if player else "", "error": rnd["error"],
             "voted": len(rnd["votes"])}
        if phase in ("guessing", "reveal"):
            r["A"] = rnd["real"] if rnd["real_is"] == "A" else rnd["twin"]
            r["B"] = rnd["twin"] if rnd["real_is"] == "A" else rnd["real"]
        if phase == "reveal":
            a = sum(1 for c in rnd["votes"].values() if c == "A")
            total = len(rnd["votes"])
            fooled = sum(1 for c in rnd["votes"].values() if c != rnd["real_is"])
            r.update(real_is=rnd["real_is"], counts={"A": a, "B": total - a},
                     pcts={"A": round(100 * a / total) if total else 0, "B": round(100 * (total - a) / total) if total else 0},
                     fooled_pct=round(100 * fooled / total) if total else 0)
            out["top"] = [{"name": g["name"], "score": g["score"]} for g in
                          sorted(room["audience"].values(), key=lambda g: (-g["score"], g["joined"]))[:5] if g["score"] > 0]
        out["round"] = r
    if guest in room["audience"]:
        g = room["audience"][guest]
        out["me"] = {"role": "audience", "name": g["name"], "score": g["score"],
                     "vote": rnd["votes"].get(guest) if rnd else None}
    elif guest in room["players"]:
        p = room["players"][guest]
        out["me"] = {"role": "player", "name": p["name"], "my_turn": bool(rnd and rnd["player_id"] == guest),
                     "answered": bool(rnd and rnd["player_id"] == guest and rnd["real"]),
                     "mine": rnd["real"] if rnd and rnd["player_id"] == guest else ""}
    return out
