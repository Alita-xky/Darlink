from fastapi import FastAPI
from fastapi.responses import HTMLResponse, RedirectResponse
import os
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from dotenv import load_dotenv
import sys
import urllib.request
import socket

import db as _db

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / '.env')
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(title="Darlink API", version="0.1")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",

        "http://localhost:8000",
        "http://127.0.0.1:8000",

        "http://localhost:8081",
        "http://127.0.0.1:8081",

        "http://localhost:8082",
        "http://127.0.0.1:8082",

        "http://localhost:54113",
        "http://127.0.0.1:54113",
        "http://localhost:54114",
        "http://127.0.0.1:54114",
        # hosted frontends that call this backend cross-origin (comma-separated, set in .env)
        *[o.strip().rstrip("/") for o in os.getenv("DARLINK_CORS_ORIGINS", "https://darlink2026.github.io").split(",") if o.strip()],
    ],
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1):\d+$",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


# ---- abuse guard for the LLM endpoints: per-IP rate limit + request size cap ----
import threading
import time as _time
from fastapi import Request
from fastapi.responses import JSONResponse

_LLM_PREFIXES = ("/api/ai/", "/chat/", "/api/self-chat/", "/distill/", "/api/plaza/click")
_LLM_MAX_BODY = 64 * 1024
_LLM_LIMIT = int(os.getenv("DARLINK_LLM_RATE_LIMIT", "90"))  # requests per window per client
_LLM_WINDOW = 300
_llm_hits: dict = {}
_llm_lock = threading.Lock()


def _client_ip(request: Request) -> str:
    return (
        request.headers.get("x-real-ip")
        or request.headers.get("cf-connecting-ip")
        or (request.client.host if request.client else "unknown")
    ).strip()


@app.middleware("http")
async def llm_abuse_guard(request: Request, call_next):
    if request.method == "POST" and request.url.path.startswith(_LLM_PREFIXES):
        try:
            length = int(request.headers.get("content-length") or 0)
        except ValueError:
            length = 0
        if length > _LLM_MAX_BODY:
            return JSONResponse({"ok": False, "reason": "payload_too_large"}, status_code=413)
        ip = _client_ip(request)
        now = _time.time()
        with _llm_lock:
            if len(_llm_hits) > 5000:
                for key in [k for k, v in _llm_hits.items() if not v or now - v[-1] > _LLM_WINDOW]:
                    _llm_hits.pop(key, None)
            hits = [t for t in _llm_hits.get(ip, []) if now - t < _LLM_WINDOW]
            if len(hits) >= _LLM_LIMIT:
                _llm_hits[ip] = hits
                return JSONResponse(
                    {"ok": False, "reason": "rate_limited", "error": "请求太频繁，请稍后再试。"},
                    status_code=429,
                )
            hits.append(now)
            _llm_hits[ip] = hits
    return await call_next(request)


@app.on_event('startup')
async def on_startup():
    _db.create_tables()
    _db.ensure_session_skill_column()
    _db.ensure_auth_columns()  # 认证系统改造：给 users/email_verifications 补新列
    _db.ensure_community_comment_columns()
    _db.ensure_community_post_columns()
    from routes import persona as persona_routes
    from routes.ai import init_http_client
    persona_routes.sync_personas()
    await init_http_client()


@app.on_event('shutdown')
async def on_shutdown():
    from routes.ai import close_http_client
    await close_http_client()


@app.get("/", response_class=HTMLResponse)
async def index():
    index_file = FRONTEND_DIR / 'index.html'
    if index_file.exists():
        return HTMLResponse(index_file.read_text(encoding='utf-8'))
    # If a FRONTEND_URL is provided (e.g. Expo web dev server), redirect there
    frontend_url = os.getenv('FRONTEND_URL')
    if frontend_url:
        return RedirectResponse(frontend_url)

    # Try to auto-detect a running Expo/web frontend on common ports and hosts
    candidates = [
        "http://127.0.0.1:8081/",
        "http://localhost:8081/",
        "http://127.0.0.1:19006/",
        "http://localhost:19006/",
    ]
    # also try to detect LAN IP of the host
    try:
        host_ip = socket.gethostbyname(socket.gethostname())
        if host_ip:
            candidates.extend([
                f"http://{host_ip}:8081/",
                f"http://{host_ip}:19006/",
            ])
    except Exception:
        host_ip = None

    for url in candidates:
        try:
            with urllib.request.urlopen(url, timeout=1) as resp:
                if resp.status >= 200 and resp.status < 400:
                    return RedirectResponse(url)
        except Exception:
            continue
    return HTMLResponse("<h1>Darlink</h1><p>Front-end not found</p>")


from routes import auth, persona, chat, profile, distill, ai, contextual_chat, user_onboarding, plaza, friends, matching, community, zhihu, stances, icebreaker, live, companion, community_v2

app.include_router(auth.router)
app.include_router(persona.router)
app.include_router(chat.router)
app.include_router(profile.router)
app.include_router(distill.router)
app.include_router(ai.router)
app.include_router(contextual_chat.router)
app.include_router(user_onboarding.router)
app.include_router(plaza.router)
app.include_router(friends.router)
app.include_router(matching.router)
app.include_router(community.router)
app.include_router(zhihu.router)
app.include_router(stances.router)
app.include_router(icebreaker.router)
app.include_router(live.router)
app.include_router(companion.router)
app.include_router(community_v2.router)


from routes import twin_inbox as twin_inbox_routes
app.include_router(twin_inbox_routes.router)
from routes import tongpin as tongpin_routes
app.include_router(tongpin_routes.router)
from routes import who as who_routes
app.include_router(who_routes.router)
from routes import zhihu_login as zhihu_login_routes, zhihu_answer as zhihu_answer_routes
app.include_router(zhihu_login_routes.router)
app.include_router(zhihu_answer_routes.router)
@app.get('/health')
async def health():
    return {'ok': True, 'status': 'ok'}
 
