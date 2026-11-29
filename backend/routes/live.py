"""Live opinion arena endpoints. Host actions need the room's host key (shown only on the big screen).

POST /api/live/rooms          {secret}                -> new room (secret = LIVE_HOST_SECRET in .env)
GET  /api/live/state          ?room=&guest=           -> public state for screen / phones
POST /api/live/join           {room, nickname, vibes} -> guest id
POST /api/live/answer         {room, guest, option_index, reason}
POST /api/live/vote           {room, guest, pair_index}
POST /api/live/host           {room, host_key, action: next|pair|reveal|lobby}
"""
import os
from typing import List

from fastapi import APIRouter
from pydantic import BaseModel, Field

import live

router = APIRouter(prefix="/api/live")


class CreateBody(BaseModel):
    secret: str = Field("", max_length=80)


@router.post("/rooms")
async def create_room(req: CreateBody):
    expected = os.getenv("LIVE_HOST_SECRET", "").strip()
    if not expected or req.secret.strip() != expected:
        return {"ok": False, "reason": "forbidden"}
    room = live.create_room()
    return {"ok": True, "room": room["code"], "host_key": room["host_key"]}


@router.get("/state")
async def state(room: str = "", guest: str = ""):
    r = live.get_room(room)
    return live.public_state(r, guest) if r else {"ok": False, "reason": "no_room"}


class JoinBody(BaseModel):
    room: str = Field(..., max_length=8)
    nickname: str = Field("", max_length=24)
    vibes: List[str] = Field(default_factory=list, max_length=3)


@router.post("/join")
async def join(req: JoinBody):
    r = live.get_room(req.room)
    if not r:
        return {"ok": False, "reason": "no_room"}
    if len(r["guests"]) >= 500:
        return {"ok": False, "reason": "room_full"}
    guest = live.join(r, req.nickname, req.vibes)
    return {"ok": True, "guest": guest["id"], "name": guest["name"]}


class AnswerBody(BaseModel):
    room: str = Field(..., max_length=8)
    guest: str = Field(..., max_length=32)
    option_index: int = Field(..., ge=0, le=4)
    reason: str = Field("", max_length=120)


@router.post("/answer")
async def answer(req: AnswerBody):
    r = live.get_room(req.room)
    if not r:
        return {"ok": False, "reason": "no_room"}
    entry = await live.answer(r, req.guest, req.option_index, req.reason)
    if not entry:
        return {"ok": False, "reason": "not_open"}
    return {"ok": True, "text": entry["text"], "option": entry["option"]}


class VoteBody(BaseModel):
    room: str = Field(..., max_length=8)
    guest: str = Field(..., max_length=32)
    pair_index: int = Field(..., ge=0, le=5)


@router.post("/vote")
async def vote(req: VoteBody):
    r = live.get_room(req.room)
    return {"ok": bool(r and live.vote(r, req.guest, req.pair_index))}


class HostBody(BaseModel):
    room: str = Field(..., max_length=8)
    host_key: str = Field(..., max_length=32)
    action: str = Field(..., max_length=10)


@router.post("/host")
async def host(req: HostBody):
    r = live.get_room(req.room)
    if not r or req.host_key != r["host_key"]:
        return {"ok": False, "reason": "forbidden"}
    if req.action == "next":
        from routes.zhihu import zhihu_feed
        feed = await zhihu_feed(user_token="", tab="foryou")
        await live.next_topic(r, feed.get("items") or [])
    elif req.action == "pair":
        await live.make_pairs(r)
    elif req.action == "reveal":
        r["phase"] = "result"
    elif req.action == "lobby":
        r["phase"] = "lobby"
    return live.public_state(r)
