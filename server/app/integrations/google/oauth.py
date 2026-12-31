import base64
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import urlencode

import httpx

from app.core.config import get_settings
from app.core.exceptions import AppError

GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_TOKENINFO_URL = "https://oauth2.googleapis.com/tokeninfo"

# In-memory short-lived state/PKCE store (can be backed by Redis in multi-worker prod)
_oauth_states: dict[str, dict[str, Any]] = {}


def _cleanup_states() -> None:
    now = datetime.now(timezone.utc)
    expired = [k for k, v in _oauth_states.items() if v["expires_at"] < now]
    for k in expired:
        _oauth_states.pop(k, None)


def create_google_auth_url(link_user_id: str | None = None) -> tuple[str, str]:
    settings = get_settings()
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise AppError(
            "Google OAuth sozlanmagan. Backend .env faylida GOOGLE_CLIENT_ID va GOOGLE_CLIENT_SECRET kiriting.",
            status_code=503,
        )

    _cleanup_states()
    state = secrets.token_urlsafe(32)
    code_verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(code_verifier.encode("ascii")).digest()
    code_challenge = base64.urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")

    _oauth_states[state] = {
        "code_verifier": code_verifier,
        "link_user_id": link_user_id,
        "expires_at": datetime.now(timezone.utc) + timedelta(minutes=10),
    }

    params = {
        "client_id": settings.GOOGLE_CLIENT_ID,
        "redirect_uri": settings.GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
        "access_type": "offline",
        "prompt": "select_account",
    }
    return f"{GOOGLE_AUTH_URL}?{urlencode(params)}", state


def consume_oauth_state(state: str) -> dict[str, Any]:
    _cleanup_states()
    entry = _oauth_states.pop(state, None)
    if not entry or entry["expires_at"] < datetime.now(timezone.utc):
        raise AppError("OAuth state yaroqsiz yoki muddati tugagan", status_code=400)
    return entry


async def exchange_code_and_verify(code: str, code_verifier: str) -> dict[str, Any]:
    settings = get_settings()
    if not settings.GOOGLE_CLIENT_ID or not settings.GOOGLE_CLIENT_SECRET:
        raise AppError("Google OAuth sozlanmagan", status_code=503)

    async with httpx.AsyncClient(timeout=15.0) as client:
        token_resp = await client.post(
            GOOGLE_TOKEN_URL,
            data={
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "code": code,
                "code_verifier": code_verifier,
                "grant_type": "authorization_code",
                "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            },
        )
        if token_resp.status_code != 200:
            raise AppError("Google token almashinuvi muvaffaqiyatsiz tugadi", status_code=400)
        tokens = token_resp.json()
        id_token_str = tokens.get("id_token")
        if not id_token_str:
            raise AppError("Google ID token qaytarilmadi", status_code=400)

        info_resp = await client.get(GOOGLE_TOKENINFO_URL, params={"id_token": id_token_str})
        if info_resp.status_code != 200:
            raise AppError("Google ID token tekshiruvdan o‘tmadi", status_code=401)
        claims = info_resp.json()

    if claims.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise AppError("Google ID token audience mos kelmadi", status_code=401)

    return {
        "sub": str(claims["sub"]),
        "email": claims.get("email"),
        "email_verified": str(claims.get("email_verified", "false")).lower() == "true",
        "name": claims.get("name") or "",
        "given_name": claims.get("given_name"),
        "family_name": claims.get("family_name"),
        "picture": claims.get("picture"),
        "access_token": tokens.get("access_token"),
        "refresh_token": tokens.get("refresh_token"),
    }
