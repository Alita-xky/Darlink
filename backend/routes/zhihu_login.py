"""Routes for "用知乎账号登录". The logic lives in backend/zhihu_oauth.py."""
import os
import time
from typing import Optional
from urllib.parse import urlencode, urlparse

import httpx
from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel

import crud
import zhihu_oauth

router = APIRouter()

RETURN_COOKIE = "dl_zhihu_return"
DEFAULT_RETURN = os.getenv("DARLINK_APP_URL", "http://127.0.0.1:54114/app.html") + "#login_luminous_identity_english_refined"


def _allowed_return(url: str) -> bool:
    try:
        parsed = urlparse(url)
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False
    hosts = {"127.0.0.1", "localhost"}
    hosts.update(h.strip() for h in os.getenv("DARLINK_ALLOWED_RETURN_HOSTS", "alitaxky.icu").split(",") if h.strip())
    host = parsed.hostname
    return host in hosts or any(host.endswith("." + h) for h in hosts)


def _back(return_to: str, **params) -> RedirectResponse:
    # the app routes with the #hash, so the query goes before it
    base, _, frag = return_to.partition("#")
    sep = "&" if "?" in base else "?"
    url = f"{base}{sep}{urlencode(params)}" + (f"#{frag}" if frag else "")
    resp = RedirectResponse(url, status_code=302)
    resp.delete_cookie(RETURN_COOKIE)
    return resp


@router.get("/api/auth/zhihu/status")
async def zhihu_status():
    return {"ok": True, "enabled": zhihu_oauth.configured()}


@router.get("/api/auth/zhihu/start")
async def zhihu_start(return_to: str = Query("")):
    target = return_to if _allowed_return(return_to) else DEFAULT_RETURN
    if not zhihu_oauth.configured():
        return _back(target, zhihu_error="not_configured")
    resp = RedirectResponse(zhihu_oauth.authorize_url(), status_code=302)
    resp.set_cookie(RETURN_COOKIE, target, max_age=600, httponly=True, samesite="lax")
    return resp


@router.get("/api/auth/zhihu/callback")
async def zhihu_callback(request: Request):
    target = request.cookies.get(RETURN_COOKIE) or DEFAULT_RETURN
    if not _allowed_return(target):
        target = DEFAULT_RETURN
    code = request.query_params.get("authorization_code") or request.query_params.get("code") or ""
    if not code:
        return _back(target, zhihu_error="denied")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            token = await zhihu_oauth.exchange_code(client, code)
            raw_user = await zhihu_oauth.fetch_user(client, token)
    except Exception as exc:
        print(f"⚠ zhihu login: {type(exc).__name__}: {exc}")
        return _back(target, zhihu_error="auth_failed")

    user = zhihu_oauth.normalize_user(raw_user)
    if not user["uid"]:
        print(f"⚠ zhihu login: no uid in user info, keys={sorted(raw_user.keys())}")
        return _back(target, zhihu_error="auth_failed")

    email = zhihu_oauth.email_for(user["uid"])
    user_token = crud.get_or_create_user_token(email)
    db_user = crud.get_user_by_token(user_token)

    snapshot = await zhihu_oauth.import_snapshot(token)
    digest = zhihu_oauth.rule_digest(user, snapshot)
    digest = await zhihu_oauth.llm_digest(digest, snapshot)
    zhihu_oauth.save_zhihu(db_user.id, user, snapshot, digest)

    ticket = zhihu_oauth.issue_ticket({
        "email": email,
        "token": user_token,
        "issued_at": int(time.time()),
        "mode": "zhihu",
        "zhihu_name": user["name"],
    })
    return _back(target, zhihu_login=ticket)


class TicketReq(BaseModel):
    ticket: str


@router.post("/api/auth/zhihu/ticket")
async def zhihu_ticket(req: TicketReq):
    session = zhihu_oauth.redeem_ticket(req.ticket)
    if not session:
        return JSONResponse({"ok": False, "reason": "ticket_expired"}, status_code=400)
    return {"ok": True, "session": session}


def _prefill(digest: dict) -> dict:
    out = {}
    if digest.get("nickname"):
        out["nickname"] = digest["nickname"][:20]
    words = digest.get("self_words") or "、".join((digest.get("topics") or [])[:3])
    if words:
        out["selfWords"] = words
    return out


@router.get("/api/user/zhihu-profile")
async def zhihu_profile(user_token: str = Query("")):
    user = crud.get_user_by_token(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    data = zhihu_oauth.load_zhihu(user.id)
    if not data:
        return {"ok": True, "linked": False}
    digest = data.get("digest") or {}
    counts = digest.get("counts") or {}
    rich = (counts.get("contents") or 0) + (counts.get("collections") or 0) >= 3
    return {
        "ok": True,
        "linked": True,
        "digest": digest,
        "rich": rich,
        "prefill": _prefill(digest),
        "linked_at": data.get("linked_at"),
    }
