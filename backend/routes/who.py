"""谁是本人 endpoints. Host actions need the room's host key (shown only on the big screen).

POST /api/who/rooms   {secret}                                -> new room (secret = LIVE_HOST_SECRET)
GET  /api/who/state   ?room=&guest=                           -> state for the screen and phones
POST /api/who/join    {room, role: audience|player, nickname, user_token}
POST /api/who/answer  {room, guest, text}                     -> the player's real answer; the twin answers next
POST /api/who/vote    {room, guest, choice: A|B}
POST /api/who/host    {room, host_key, action: next|reveal|lobby, question}
"""
import os

from fastapi import APIRouter
from pydantic import BaseModel, Field

import crud
import who

router = APIRouter(prefix="/api/who")


class CreateBody(BaseModel):
    secret: str = Field("", max_length=80)


@router.post("/rooms")
async def create_room(req: CreateBody):
    expected = os.getenv("LIVE_HOST_SECRET", "").strip()
    if not expected or req.secret.strip() != expected:
        return {"ok": False, "reason": "forbidden"}
    room = who.create_room()
    return {"ok": True, "room": room["code"], "host_key": room["host_key"]}


@router.get("/state")
async def state(room: str = "", guest: str = ""):
    r = who.get_room(room)
    return who.public_state(r, guest) if r else {"ok": False, "reason": "no_room"}


class JoinBody(BaseModel):
    room: str = Field(..., max_length=8)
    role: str = Field("audience", max_length=10)
    nickname: str = Field("", max_length=24)
    user_token: str = Field("", max_length=64)


@router.post("/join")
async def join(req: JoinBody):
    r = who.get_room(req.room)
    if not r:
        return {"ok": False, "reason": "no_room"}
    if req.role == "player":
        user = crud.get_user_by_token(req.user_token.strip()) if req.user_token.strip() else None
        if not user:
            return {"ok": False, "reason": "auth_required"}
        if len(r["players"]) >= 6:
            return {"ok": False, "reason": "room_full"}
        p = who.join_player(r, user.id)
        return {"ok": True, "guest": p["id"], "name": p["name"], "role": "player"}
    if len(r["audience"]) >= 800:
        return {"ok": False, "reason": "room_full"}
    g = who.join_audience(r, req.nickname)
    return {"ok": True, "guest": g["id"], "name": g["name"], "role": "audience"}


class AnswerBody(BaseModel):
    room: str = Field(..., max_length=8)
    guest: str = Field(..., max_length=32)
    text: str = Field(..., max_length=200)


@router.post("/answer")
async def answer(req: AnswerBody):
    r = who.get_room(req.room)
    if not r:
        return {"ok": False, "reason": "no_room"}
    rnd = await who.player_answer(r, req.guest, req.text)
    if not rnd:
        return {"ok": False, "reason": (r["round"] or {}).get("error") or "not_open"}
    return {"ok": True}


class VoteBody(BaseModel):
    room: str = Field(..., max_length=8)
    guest: str = Field(..., max_length=32)
    choice: str = Field(..., max_length=1)


@router.post("/vote")
async def vote(req: VoteBody):
    r = who.get_room(req.room)
    return {"ok": bool(r and who.vote(r, req.guest, req.choice.upper()))}


class HostBody(BaseModel):
    room: str = Field(..., max_length=8)
    host_key: str = Field(..., max_length=32)
    action: str = Field(..., max_length=10)
    question: str = Field("", max_length=80)


@router.post("/host")
async def host(req: HostBody):
    r = who.get_room(req.room)
    if not r or req.host_key != r["host_key"]:
        return {"ok": False, "reason": "forbidden"}
    if req.action == "next":
        if not who.next_round(r, req.question):
            return {**who.public_state(r), "ok": False, "reason": "no_player"}
    elif req.action == "reveal":
        who.reveal(r)
    elif req.action == "lobby":
        r["phase"] = "lobby"
    return who.public_state(r)
