from fastapi import APIRouter, Depends, Header, Query, Request
from fastapi.responses import RedirectResponse
from sqlalchemy import delete
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppError, api_ok
from app.core.permissions import get_current_user
from app.core.security import hash_password, validate_password_strength, verify_password
from app.database.connection import get_db
from app.integrations.google.oauth import (
    consume_oauth_state,
    create_google_auth_url,
    exchange_code_and_verify,
)
from app.integrations.telegram.bot import (
    handle_telegram_webhook_update,
    verify_telegram_login_payload,
)
from app.models.auth import AuthAccount, TelegramAccount
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TelegramAuthRequest,
)
from app.services.auth_service import (
    create_password_reset_token,
    login_or_create_google_user,
    login_or_create_telegram_user,
    login_user,
    register_user,
    reset_password_with_token,
    revoke_refresh_token,
    rotate_refresh_token,
    serialize_user,
)

router = APIRouter(tags=["Authentication"])


def _set_auth_cookies(response, access_token: str, refresh_token: str) -> None:
    settings = get_settings()
    secure = settings.APP_ENV == "production"
    response.set_cookie(
        "kimyolab_access",
        access_token,
        httponly=True,
        samesite="lax",
        secure=secure,
        max_age=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    response.set_cookie(
        "kimyolab_refresh",
        refresh_token,
        httponly=True,
        samesite="lax",
        secure=secure,
        max_age=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        path="/",
    )


@router.post("/auth/register")
async def register(body: RegisterRequest, request: Request, db: AsyncSession = Depends(get_db)):
    result = await register_user(
        db,
        username=body.username,
        email=str(body.email) if body.email else None,
        password=body.password,
        full_name=body.full_name,
        role=body.role,
        user_agent=request.headers.get("user-agent"),
        ip_address=request.client.host if request.client else None,
    )
    resp = api_ok(result, message="Ro‘yxatdan o‘tish muvaffaqiyatli", status_code=201)
    _set_auth_cookies(resp, result["access_token"], result["refresh_token"])
    return resp


@router.post("/auth/login")
async def login(body: LoginRequest, request: Request, db: AsyncSession = Depends(get_db)):
    result = await login_user(
        db,
        identifier=body.identifier,
        password=body.password,
        user_agent=request.headers.get("user-agent"),
        ip_address=request.client.host if request.client else None,
    )
    resp = api_ok(result, message="Tizimga muvaffaqiyatli kirdingiz")
    _set_auth_cookies(resp, result["access_token"], result["refresh_token"])
    return resp


@router.post("/auth/refresh")
async def refresh(body: RefreshRequest, request: Request, db: AsyncSession = Depends(get_db)):
    raw = body.refresh_token or request.cookies.get("kimyolab_refresh")
    if not raw:
        raise AppError("Refresh token taqdim etilmadi", status_code=401)
    result = await rotate_refresh_token(db, raw)
    resp = api_ok(result, message="Token yangilandi")
    _set_auth_cookies(resp, result["access_token"], result["refresh_token"])
    return resp


@router.post("/auth/logout")
async def logout(request: Request, db: AsyncSession = Depends(get_db)):
    await revoke_refresh_token(db, request.cookies.get("kimyolab_refresh"))
    resp = api_ok({}, message="Tizimdan chiqildi")
    resp.delete_cookie("kimyolab_access", path="/")
    resp.delete_cookie("kimyolab_refresh", path="/")
    return resp


@router.get("/auth/me")
async def me(user: User = Depends(get_current_user)):
    return api_ok({"user": serialize_user(user)})


@router.post("/auth/forgot-password")
async def forgot_password(body: ForgotPasswordRequest, db: AsyncSession = Depends(get_db)):
    token = await create_password_reset_token(db, str(body.email))
    settings = get_settings()
    data = {"sent": True}
    if settings.DEBUG and token:
        data["dev_reset_token"] = token
    return api_ok(data, message="Agar email ro‘yxatda bo‘lsa, parolni tiklash havolasi yuborildi")


@router.post("/auth/reset-password")
async def reset_password(body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)):
    await reset_password_with_token(db, body.token, body.new_password)
    return api_ok({}, message="Parol muvaffaqiyatli yangilandi")


@router.post("/auth/change-password")
async def change_password(
    body: ChangePasswordRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not user.password_hash or not verify_password(body.current_password, user.password_hash):
        raise AppError("Joriy parol noto‘g‘ri", status_code=400)
    errors = validate_password_strength(body.new_password)
    if errors:
        raise AppError("Yangi parol talablarga javob bermaydi", status_code=422, errors=errors)
    user.password_hash = hash_password(body.new_password)
    await db.flush()
    return api_ok({}, message="Parol almashtirildi")


# ───────────── Google OAuth 2.0 ─────────────


@router.get("/auth/google/login")
async def google_login(redirect: bool = Query(default=False)):
    url, state = create_google_auth_url()
    if redirect:
        return RedirectResponse(url=url, status_code=302)
    return api_ok({"authorization_url": url, "state": state})


@router.get("/auth/google/callback")
async def google_callback(
    code: str = Query(...),
    state: str = Query(...),
    request: Request = None,
    db: AsyncSession = Depends(get_db),
):
    state_data = consume_oauth_state(state)
    claims = await exchange_code_and_verify(code, state_data["code_verifier"])
    result = await login_or_create_google_user(
        db,
        google_claims=claims,
        link_user_id=state_data.get("link_user_id"),
        user_agent=request.headers.get("user-agent") if request else None,
        ip_address=request.client.host if request and request.client else None,
    )
    settings = get_settings()
    resp = RedirectResponse(url=f"{settings.FRONTEND_URL}/account?oauth=google_ok", status_code=302)
    _set_auth_cookies(resp, result["access_token"], result["refresh_token"])
    return resp


@router.post("/auth/google/link")
async def google_link(user: User = Depends(get_current_user)):
    url, state = create_google_auth_url(link_user_id=str(user.id))
    return api_ok({"authorization_url": url, "state": state})


@router.delete("/auth/google/unlink")
async def google_unlink(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await db.execute(delete(AuthAccount).where(AuthAccount.user_id == user.id, AuthAccount.provider == "google"))
    return api_ok({}, message="Google hisobi uzildi")


# ───────────── Telegram Bot Authentication (@KimyoLabBot) ─────────────


@router.post("/auth/telegram/verify")
async def telegram_verify(body: TelegramAuthRequest, request: Request, db: AsyncSession = Depends(get_db)):
    verified = verify_telegram_login_payload(body.model_dump())
    result = await login_or_create_telegram_user(
        db,
        tg_data=verified,
        user_agent=request.headers.get("user-agent"),
        ip_address=request.client.host if request.client else None,
    )
    resp = api_ok(result, message="Telegram orqali muvaffaqiyatli kirdingiz")
    _set_auth_cookies(resp, result["access_token"], result["refresh_token"])
    return resp


@router.post("/auth/telegram/link")
async def telegram_link(
    body: TelegramAuthRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    verified = verify_telegram_login_payload(body.model_dump())
    result = await login_or_create_telegram_user(db, tg_data=verified, link_user=user)
    return api_ok(result, message="Telegram hisobi muvaffaqiyatli ulandi")


@router.delete("/auth/telegram/unlink")
async def telegram_unlink(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await db.execute(delete(TelegramAccount).where(TelegramAccount.user_id == user.id))
    return api_ok({}, message="Telegram hisobi uzildi")


@router.post("/telegram/webhook")
async def telegram_webhook(
    request: Request,
    x_telegram_bot_api_secret_token: str | None = Header(default=None),
):
    settings = get_settings()
    if settings.TELEGRAM_WEBHOOK_SECRET and x_telegram_bot_api_secret_token != settings.TELEGRAM_WEBHOOK_SECRET:
        raise AppError("Webhook secret token noto‘g‘ri", status_code=403)
    payload = await request.json()
    res = await handle_telegram_webhook_update(payload)
    return api_ok(res)
