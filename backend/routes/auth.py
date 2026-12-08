import os
import asyncio
import threading
import time
from typing import Optional

from fastapi import APIRouter, Request
from pydantic import BaseModel, EmailStr
import crud
import email_service

router = APIRouter()

# 测试模式：为 1 时接受固定测试码 TEST_AUTH_CODE（团队联调用）。生产务必设为 0。
TEST_AUTH_CODE = os.getenv("DARLINK_TEST_AUTH_CODE", "000000")
TEST_MODE = os.getenv("DARLINK_TEST_MODE", "0") == "1"

# 为 1 时即使配了邮件、发信失败也把验证码回显到接口（仅联调用）。生产设 0，避免验证码泄露。
EXPOSE_DEV_CODE = os.getenv("DARLINK_DEV", "0") == "1"


class RequestCodeReq(BaseModel):
    email: EmailStr
    lang: Optional[str] = None


class VerifyCodeReq(BaseModel):
    email: EmailStr
    code: str = ""
    password: str = ""
    remember: bool = False
    lang: Optional[str] = None


def _copy(lang: Optional[str], en: str, zh_hans: str, zh_hant: str) -> str:
    if lang == "zhHant":
        return zh_hant
    if lang == "zhHans":
        return zh_hans
    return en


def _norm_email(email: str) -> str:
    return str(email or "").strip().lower()


def _rate_limit_response(lang: Optional[str], remaining: int):
    return {
        'ok': False,
        'reason': 'rate_limited',
        'retry_after': remaining,
        'error': _copy(
            lang,
            f'Please wait {remaining}s before requesting another code.',
            f'请等待 {remaining} 秒后再发送验证码。',
            f'請等待 {remaining} 秒後再發送驗證碼。',
        ),
    }


def _send_code_response(email: str, code: str, lang: Optional[str], sent: bool):
    if sent:
        return {
            'ok': True, 'sent': True, 'mode': 'email',
            'message': _copy(
                lang,
                'Verification code sent to your email.',
                '验证码已发送到你的邮箱。',
                '驗證碼已發送到你的郵箱。',
            ),
        }
    if EXPOSE_DEV_CODE:
        return {
            'ok': True, 'sent': False, 'mode': 'dev', 'dev_code': code,
            'message': _copy(
                lang,
                f'Dev mode, code: {code}',
                f'开发模式，验证码：{code}',
                f'開發模式，驗證碼：{code}',
            ),
        }
    return {
        'ok': False, 'reason': 'email_send_failed',
        'error': _copy(
            lang,
            'Failed to send verification email. Please try again later.',
            '验证码邮件发送失败，请稍后重试。',
            '驗證碼郵件發送失敗，請稍後重試。',
        ),
    }


# ---- new accounts need a university email ----
# Mainland universities use *.edu.cn, most Hong Kong ones *.edu.hk; several HK universities use a
# bare .hk domain (connect.hku.hk, connect.ust.hk, connect.polyu.hk, s.eduhk.hk, ln.hk, ...).
# Other academic suffixes (.edu, .edu.xx, .ac.xx) are accepted as well. Existing accounts are never
# blocked; extra domains can be allowed with DARLINK_EXTRA_EMAIL_DOMAINS=a.com,b.org.
_HK_UNIVERSITY_DOMAINS = {
    "hku.hk", "ust.hk", "hkust.hk", "polyu.hk", "eduhk.hk", "ln.hk", "hkmu.hk", "cuhk.hk", "cityu.hk", "hkbu.hk",
}
_EXTRA_EMAIL_DOMAINS = {
    d.strip().lower().lstrip("@.") for d in os.getenv("DARLINK_EXTRA_EMAIL_DOMAINS", "").split(",") if d.strip()
}


def _is_university_email(email: str) -> bool:
    domain = (email or "").rsplit("@", 1)[-1].strip().lower().rstrip(".")
    labels = domain.split(".")
    if len(labels) < 2 or not all(labels):
        return False
    if any(domain == base or domain.endswith("." + base) for base in _HK_UNIVERSITY_DOMAINS | _EXTRA_EMAIL_DOMAINS):
        return True
    if labels[-1] == "edu":
        return True
    return len(labels) >= 3 and labels[-2] in ("edu", "ac") and len(labels[-1]) == 2


def _needs_university_email(email: str) -> bool:
    return not crud.get_user_token_by_email(email) and not _is_university_email(email)


def _university_email_response(lang: Optional[str]):
    return {
        'ok': False,
        'reason': 'university_email_required',
        'error': _copy(
            lang,
            'Please sign up with your university email (e.g. name@pku.edu.cn or name@connect.hku.hk).',
            '请使用大学邮箱注册（例如 name@pku.edu.cn、name@connect.hku.hk）。',
            '請使用大學郵箱註冊（例如 name@pku.edu.cn、name@connect.hku.hk）。',
        ),
    }


# ---- brute-force protection (single uvicorn worker, so in-memory is enough) ----
_FAIL_WINDOW_SECONDS = 15 * 60
_FAIL_LIMIT_PER_EMAIL = 8
_FAIL_LIMIT_PER_IP = 40
_fail_lock = threading.Lock()
_failures: dict = {}


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get('cf-connecting-ip') or request.headers.get('x-real-ip') or ''
    if forwarded:
        return forwarded.strip()
    return request.client.host if request.client else 'unknown'


def _recent_failures(key: str) -> int:
    now = time.time()
    with _fail_lock:
        hits = [t for t in _failures.get(key, []) if now - t < _FAIL_WINDOW_SECONDS]
        if hits:
            _failures[key] = hits
        else:
            _failures.pop(key, None)
        return len(hits)


def _locked_out(email: str, ip: str) -> bool:
    return _recent_failures(f'email:{email}') >= _FAIL_LIMIT_PER_EMAIL or _recent_failures(f'ip:{ip}') >= _FAIL_LIMIT_PER_IP


def _record_failure(email: str, ip: str) -> None:
    now = time.time()
    with _fail_lock:
        _failures.setdefault(f'email:{email}', []).append(now)
        _failures.setdefault(f'ip:{ip}', []).append(now)


def _clear_failures(email: str) -> None:
    with _fail_lock:
        _failures.pop(f'email:{email}', None)


def _locked_out_response(lang: Optional[str]):
    return {
        'ok': False,
        'reason': 'too_many_attempts',
        'error': _copy(
            lang,
            'Too many failed attempts. Please wait 15 minutes and try again.',
            '尝试次数过多，请 15 分钟后再试。',
            '嘗試次數過多，請 15 分鐘後再試。',
        ),
    }


@router.post('/api/auth/request-code')
async def request_code(req: RequestCodeReq):
    """生成并发送6位验证码。未配置邮件服务时降级为 dev_code 直接返回验证码。"""
    email = _norm_email(req.email)
    if _needs_university_email(email):
        return _university_email_response(req.lang)
    remaining = crud.get_code_send_cooldown_remaining(email)
    if remaining > 0:
        return _rate_limit_response(req.lang, remaining)

    code = crud.create_verification_code(email)
    sent = await email_service.send_verification_code(email, code, req.lang)
    return _send_code_response(email, code, req.lang, sent)


@router.post('/api/auth/verify')
async def verify_code(req: VerifyCodeReq, request: Request):
    """注册或登录。
    - 已注册且设了密码的邮箱：走登录（只校验密码，无需验证码）。
    - 新邮箱或老 magic-link 用户：走注册（需验证码 + 设置密码）。
    """
    email = _norm_email(req.email)
    code = ''.join(ch for ch in str(req.code or '') if ch.isdigit())
    password = req.password or ''

    if len(password) < 6:
        return {
            'ok': False, 'reason': 'weak_password',
            'error': _copy(req.lang, 'Password must be at least 6 characters.', '密码至少需要 6 位。', '密碼至少需要 6 位。'),
        }

    ip = _client_ip(request)
    if _locked_out(email, ip):
        return _locked_out_response(req.lang)

    # ---- 登录路径：邮箱已注册且有密码 ----
    if crud.email_has_password(email):
        # password hashing is slow; keep it off the event loop
        user_token = await asyncio.to_thread(crud.authenticate_user, email, password)
        if not user_token:
            _record_failure(email, ip)
            return {
                'ok': False, 'reason': 'invalid_credentials',
                'error': _copy(req.lang, 'Incorrect email or password.', '邮箱或密码错误。', '郵箱或密碼錯誤。'),
            }
        _clear_failures(email)
        return _session_resp(email, user_token)

    # ---- 注册路径：新用户或无密码的老用户，需要验证码 ----
    if _needs_university_email(email):
        return _university_email_response(req.lang)
    code_ok = crud.verify_code(email, code)
    if not code_ok and TEST_MODE and code == TEST_AUTH_CODE:
        code_ok = True
    if not code_ok:
        _record_failure(email, ip)
        return {
            'ok': False, 'reason': 'invalid_code',
            'error': _copy(req.lang, 'Invalid or expired verification code.', '验证码错误或已过期。', '驗證碼錯誤或已過期。'),
        }

    user_token = crud.register_user_with_password(email, password)
    if not user_token:
        return {
            'ok': False, 'reason': 'user_create_failed',
            'error': _copy(req.lang, 'Registration failed. Please try again.', '注册失败，请重新尝试。', '註冊失敗，請重新嘗試。'),
        }
    return _session_resp(email, user_token)




class ResetPasswordReq(BaseModel):
    email: EmailStr
    code: str = ""
    password: str = ""
    lang: Optional[str] = None


@router.post('/api/auth/forgot-password/request-code')
async def forgot_password_request_code(req: RequestCodeReq):
    """已注册账号申请重置密码验证码（60 秒冷却）。"""
    email = _norm_email(req.email)
    if not crud.email_has_password(email):
        return {
            'ok': False,
            'reason': 'no_account',
            'error': _copy(
                req.lang,
                'No account found for this email.',
                '该邮箱尚未注册，无法重置密码。',
                '該郵箱尚未註冊，無法重設密碼。',
            ),
        }
    remaining = crud.get_code_send_cooldown_remaining(email)
    if remaining > 0:
        return _rate_limit_response(req.lang, remaining)

    code = crud.create_verification_code(email)
    sent = await email_service.send_password_reset_code(email, code, req.lang)
    return _send_code_response(email, code, req.lang, sent)


@router.post('/api/auth/forgot-password/reset')
async def forgot_password_reset(req: ResetPasswordReq, request: Request):
    """校验验证码并重置密码。测试码在这里永远无效。"""
    email = _norm_email(req.email)
    ip = _client_ip(request)
    if _locked_out(email, ip):
        return _locked_out_response(req.lang)
    code = ''.join(ch for ch in str(req.code or '') if ch.isdigit())
    password = req.password or ''

    if len(password) < 6:
        return {
            'ok': False,
            'reason': 'weak_password',
            'error': _copy(req.lang, 'Password must be at least 6 characters.', '密码至少需要 6 位。', '密碼至少需要 6 位。'),
        }
    if not crud.email_has_password(email):
        return {
            'ok': False,
            'reason': 'no_account',
            'error': _copy(req.lang, 'No account found for this email.', '该邮箱尚未注册。', '該郵箱尚未註冊。'),
        }

    code_ok = crud.verify_code(email, code)
    if not code_ok:
        _record_failure(email, ip)
        return {
            'ok': False,
            'reason': 'invalid_code',
            'error': _copy(req.lang, 'Invalid or expired verification code.', '验证码错误或已过期。', '驗證碼錯誤或已過期。'),
        }
    _clear_failures(email)
    if not await asyncio.to_thread(crud.update_user_password, email, password):
        return {
            'ok': False,
            'reason': 'reset_failed',
            'error': _copy(req.lang, 'Password reset failed. Please try again.', '密码重置失败，请重试。', '密碼重設失敗，請重試。'),
        }
    return {
        'ok': True,
        'message': _copy(
            req.lang,
            'Password reset successful. You can now sign in with your new password.',
            '密码已重置，请使用新密码登录。',
            '密碼已重設，請使用新密碼登入。',
        ),
    }


# ---- 游客进入：给评委和演示用的共享体验账号 ----
# Off unless DARLINK_GUEST_LOGIN=1. Everyone who taps it shares one account, so the
# client never needs a password; DARLINK_GUEST_EMAIL picks which account that is.
GUEST_LOGIN = os.getenv("DARLINK_GUEST_LOGIN", "0") == "1"
GUEST_EMAIL = (os.getenv("DARLINK_GUEST_EMAIL", "") or "guest@demo.darlink").strip().lower()


@router.get('/api/auth/guest')
async def guest_status():
    return {'ok': True, 'enabled': GUEST_LOGIN}


# Each visitor gets a private copy of that account (guest_clone.py), so one visitor's chats and answers
# never reach the next visitor or reshape the preset twin. DARLINK_GUEST_PER_VISITOR=0 shares the account.
GUEST_PER_VISITOR = os.getenv("DARLINK_GUEST_PER_VISITOR", "1") == "1"


@router.post('/api/auth/guest')
async def guest_login(request: Request):
    if not GUEST_LOGIN:
        return {'ok': False, 'reason': 'guest_disabled'}
    email, user_token = GUEST_EMAIL, None
    if GUEST_PER_VISITOR:
        import guest_clone
        import tongpin
        ip = (request.headers.get('cf-connecting-ip') or (request.headers.get('x-forwarded-for') or '').split(',')[0].strip()
              or (request.client.host if request.client else ''))
        if not guest_clone.allow(ip):
            return {'ok': False, 'reason': 'guest_busy'}
        made = guest_clone.clone(GUEST_EMAIL, {t['topic_key'] for t in tongpin.daily_topics()})
        if made:
            email, user_token = made
    if not user_token:
        user_token = crud.get_or_create_user_token(GUEST_EMAIL)
    if not user_token:
        return {'ok': False, 'reason': 'guest_unavailable'}
    resp = _session_resp(email, user_token)
    resp['session']['mode'] = 'guest'
    return resp


def _session_resp(email: str, user_token: str):
    return {
        'ok': True,
        'session': {
            'email': email,
            'token': user_token,
            'issued_at': int(time.time()),
            'mode': 'email',
        },
    }
