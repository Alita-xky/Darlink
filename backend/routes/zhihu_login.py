"""Routes for "用知乎账号登录". The logic lives in backend/zhihu_oauth.py."""
import hashlib
import hmac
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
DEFAULT_RETURN = os.getenv("DARLINK_APP_URL", "http://127.0.0.1:54114/app.html") + "#/login"


def _allowed_return(url: str) -> bool:
    try:
        parsed = urlparse(url)
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        return False
    hosts = {"127.0.0.1", "localhost"}
    hosts.update(h.strip() for h in os.getenv("DARLINK_ALLOWED_RETURN_HOSTS", "alitaxky.icu,darlink2026.github.io").split(",") if h.strip())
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


def _sign(value: str) -> str:
    key = (zhihu_oauth.app_key() or os.getenv("LIVE_HOST_SECRET", "") or "darlink").encode()
    return hmac.new(key, value.encode(), hashlib.sha256).hexdigest()[:32]


def _signed(value: str, sig: str) -> bool:
    return bool(sig) and hmac.compare_digest(sig, _sign(value))


def _request_host(request: Request) -> str:
    return (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(",")[0].split(":")[0].strip().lower()


def _same_host(url: str, host: str) -> bool:
    try:
        return bool(host) and (urlparse(url).hostname or "").lower() == host
    except ValueError:
        return False


@router.get("/api/auth/zhihu/start")
async def zhihu_start(request: Request, return_to: str = Query(""), sig: str = Query("")):
    own_host = _request_host(request)
    ok = _signed(return_to, sig) or _allowed_return(return_to) or _same_host(return_to, own_host)
    target = return_to if ok and return_to else DEFAULT_RETURN
    if not zhihu_oauth.configured():
        return _back(target, zhihu_error="not_configured")
    callback = urlparse(zhihu_oauth.redirect_uri())
    if callback.hostname and own_host and own_host != callback.hostname.lower():
        # Zhihu only sends people back to the registered callback host; start there so the return cookie lives on it
        hop = f"{callback.scheme}://{callback.netloc}/api/auth/zhihu/start?{urlencode({'return_to': target, 'sig': _sign(target)})}"
        return RedirectResponse(hop, status_code=302)
    resp = RedirectResponse(zhihu_oauth.authorize_url(), status_code=302)
    resp.set_cookie(RETURN_COOKIE, f"{target}|{_sign(target)}", max_age=600, httponly=True, samesite="lax")
    return resp


@router.get("/api/auth/zhihu/callback")
async def zhihu_callback(request: Request):
    raw = request.cookies.get(RETURN_COOKIE) or ""
    value, _, sig = raw.strip('"').rpartition("|")
    target = value if value and _signed(value, sig) else DEFAULT_RETURN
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
    # 「三个词形容自己」 stays empty: Zhihu topics are not the user's own words, and the card prompt would read them as such
    return out


@router.get("/api/user/zhihu-profile")
async def zhihu_profile(user_token: str = Query("")):
    user = crud.get_user_by_token(user_token)
    if not user:
        return {"ok": False, "reason": "auth_required"}
    data = zhihu_oauth.load_zhihu(user.id)
    if not data:
        return {"ok": True, "linked": False}
    digest = zhihu_oauth.current_digest(user.id)
    rich = zhihu_oauth.is_rich(digest)
    return {
        "ok": True,
        "linked": True,
        "digest": digest,
        "rich": rich,
        "prefill": _prefill(digest),
        "linked_at": data.get("linked_at"),
    }
