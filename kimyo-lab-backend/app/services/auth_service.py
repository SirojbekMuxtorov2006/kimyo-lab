from datetime import datetime, timedelta, timezone
import secrets
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    generate_secure_token,
    hash_password,
    sha256_hex,
    validate_password_strength,
    verify_password,
)
from app.database.base import utcnow
from app.models.achievement import UserXp
from app.models.auth import (
    AuthAccount,
    LoginAttempt,
    PasswordResetToken,
    RefreshToken,
    TelegramAccount,
    UserSession,
)
from app.models.user import User, UserRole, UserStatus


def serialize_user(user: User) -> dict:
    return {
        "id": str(user.id),
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "avatar_url": user.avatar_url,
        "role": user.role.value,
        "email_verified": user.email_verified,
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


async def _issue_token_pair(
    db: AsyncSession,
    user: User,
    user_agent: str | None = None,
    ip_address: str | None = None,
    family_id: str | None = None,
) -> dict:
    fam = family_id or secrets.token_hex(16)
    access_token = create_access_token(str(user.id), user.role.value)
    refresh_token, expires = create_refresh_token(str(user.id), fam)

    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=sha256_hex(refresh_token),
            family_id=fam,
            expires_at=expires,
        )
    )
    if family_id is None:
        db.add(
            UserSession(
                user_id=user.id,
                family_id=fam,
                user_agent=(user_agent or "")[:500],
                ip_address=ip_address,
                expires_at=expires,
            )
        )
    user.last_login_at = utcnow()
    await db.flush()
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": serialize_user(user),
    }


async def register_user(
    db: AsyncSession,
    username: str,
    password: str,
    full_name: str,
    email: str | None = None,
    role: str = "STUDENT",
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    pw_errors = validate_password_strength(password)
    if pw_errors:
        raise AppError("Parol talablarga javob bermaydi", status_code=422, errors=pw_errors)

    clean_username = username.strip().lower()
    clean_email = email.strip().lower() if email else None

    conds = [User.username == clean_username]
    if clean_email:
        conds.append(User.email == clean_email)
    existing = (await db.execute(select(User).where(or_(*conds)))).scalar_one_or_none()
    if existing:
        raise AppError("Ushbu username yoki email allaqachon ro‘yxatdan o‘tgan", status_code=409)

    safe_role = UserRole.TEACHER if role.upper() == "TEACHER" else UserRole.STUDENT
    user = User(
        username=clean_username,
        email=clean_email,
        password_hash=hash_password(password),
        full_name=full_name.strip(),
        role=safe_role,
        status=UserStatus.ACTIVE,
        email_verified=False,
    )
    db.add(user)
    await db.flush()
    db.add(UserXp(user_id=user.id, total_xp=0, level=1, streak_days=1))
    await db.flush()
    return await _issue_token_pair(db, user, user_agent=user_agent, ip_address=ip_address)


async def login_user(
    db: AsyncSession,
    identifier: str,
    password: str,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    ident = identifier.strip().lower()
    window = utcnow() - timedelta(minutes=15)
    failed_attempts = (
        await db.execute(
            select(LoginAttempt).where(
                LoginAttempt.identifier == ident,
                LoginAttempt.succeeded.is_(False),
                LoginAttempt.created_at >= window,
            )
        )
    ).scalars().all()
    if len(failed_attempts) >= 10:
        raise AppError("Juda ko‘p muvaffaqiyatsiz urinish. 15 daqiqadan so‘ng qayta urinib ko‘ring.", status_code=429)

    user = (
        await db.execute(select(User).where(or_(User.username == ident, User.email == ident)))
    ).scalar_one_or_none()

    ok = bool(user and user.password_hash and verify_password(password, user.password_hash))
    db.add(LoginAttempt(identifier=ident, ip_address=ip_address or "unknown", succeeded=ok))
    await db.flush()

    if not ok or not user or not user.is_active or user.status != UserStatus.ACTIVE:
        raise AppError("Login yoki parol noto‘g‘ri", status_code=401)

    return await _issue_token_pair(db, user, user_agent=user_agent, ip_address=ip_address)


async def rotate_refresh_token(db: AsyncSession, raw_refresh_token: str) -> dict:
    try:
        payload = decode_token(raw_refresh_token)
    except Exception as exc:
        raise AppError("Yaroqsiz refresh token", status_code=401) from exc

    if payload.get("type") != "refresh":
        raise AppError("Noto‘g‘ri token turi", status_code=401)

    token_hash = sha256_hex(raw_refresh_token)
    stored = (await db.execute(select(RefreshToken).where(RefreshToken.token_hash == token_hash))).scalar_one_or_none()
    if not stored:
        raise AppError("Refresh token topilmadi", status_code=401)

    if stored.revoked_at is not None:
        # Refresh token reuse detected — revoke entire family
        family_tokens = (await db.execute(select(RefreshToken).where(RefreshToken.family_id == stored.family_id))).scalars().all()
        now = utcnow()
        for t in family_tokens:
            t.revoked_at = t.revoked_at or now
        raise AppError("Token qayta ishlatilgani aniqlandi. Qayta kiring.", status_code=401)

    exp = stored.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < utcnow():
        raise AppError("Refresh token muddati tugagan", status_code=401)

    user = (await db.execute(select(User).where(User.id == stored.user_id))).scalar_one_or_none()
    if not user or not user.is_active:
        raise AppError("Foydalanuvchi faol emas", status_code=401)

    stored.revoked_at = utcnow()
    pair = await _issue_token_pair(db, user, family_id=stored.family_id)
    stored.replaced_by_hash = sha256_hex(pair["refresh_token"])
    await db.flush()
    return pair


async def revoke_refresh_token(db: AsyncSession, raw_refresh_token: str | None) -> None:
    if not raw_refresh_token:
        return
    token_hash = sha256_hex(raw_refresh_token)
    stored = (await db.execute(select(RefreshToken).where(RefreshToken.token_hash == token_hash))).scalar_one_or_none()
    if stored and stored.revoked_at is None:
        stored.revoked_at = utcnow()
        await db.flush()


async def create_password_reset_token(db: AsyncSession, email: str) -> str | None:
    user = (await db.execute(select(User).where(User.email == email.strip().lower()))).scalar_one_or_none()
    if not user:
        return None
    raw = generate_secure_token(32)
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=sha256_hex(raw),
            expires_at=utcnow() + timedelta(hours=1),
        )
    )
    await db.flush()
    return raw


async def reset_password_with_token(db: AsyncSession, raw_token: str, new_password: str) -> None:
    pw_errors = validate_password_strength(new_password)
    if pw_errors:
        raise AppError("Yangi parol talablarga javob bermaydi", status_code=422, errors=pw_errors)
    row = (
        await db.execute(select(PasswordResetToken).where(PasswordResetToken.token_hash == sha256_hex(raw_token)))
    ).scalar_one_or_none()
    if not row or row.used_at is not None:
        raise AppError("Tiklash havolasi yaroqsiz", status_code=400)
    exp = row.expires_at if row.expires_at.tzinfo else row.expires_at.replace(tzinfo=timezone.utc)
    if exp < utcnow():
        raise AppError("Tiklash havolasi muddati tugagan", status_code=400)
    user = (await db.execute(select(User).where(User.id == row.user_id))).scalar_one()
    user.password_hash = hash_password(new_password)
    row.used_at = utcnow()
    await db.flush()


async def login_or_create_google_user(
    db: AsyncSession,
    google_claims: dict,
    link_user_id: str | None = None,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    sub = google_claims["sub"]
    account = (
        await db.execute(
            select(AuthAccount).where(AuthAccount.provider == "google", AuthAccount.provider_account_id == sub)
        )
    ).scalar_one_or_none()

    if link_user_id:
        if account and str(account.user_id) != link_user_id:
            raise AppError("Bu Google hisobi boshqa foydalanuvchiga ulangan", status_code=409)
        user = (await db.execute(select(User).where(User.id == link_user_id))).scalar_one_or_none()
        if not user:
            raise AppError("Foydalanuvchi topilmadi", status_code=404)
        if not account:
            db.add(
                AuthAccount(
                    user_id=user.id,
                    provider="google",
                    provider_account_id=sub,
                    access_token=google_claims.get("access_token"),
                    refresh_token=google_claims.get("refresh_token"),
                )
            )
            await db.flush()
        return await _issue_token_pair(db, user, user_agent=user_agent, ip_address=ip_address)

    user: User | None = None
    if account:
        user = (await db.execute(select(User).where(User.id == account.user_id))).scalar_one_or_none()
    elif google_claims.get("email") and google_claims.get("email_verified"):
        user = (await db.execute(select(User).where(User.email == google_claims["email"].lower()))).scalar_one_or_none()

    if not user:
        base_username = (google_claims.get("email") or f"google_{sub[:8]}").split("@")[0].lower()
        clean_base = "".join(c for c in base_username if c.isalnum() or c in "_.-") or "user"
        username = f"{clean_base}_{secrets.token_hex(3)}"
        user = User(
            username=username,
            email=google_claims.get("email").lower() if google_claims.get("email") else None,
            full_name=google_claims.get("name") or username,
            first_name=google_claims.get("given_name"),
            last_name=google_claims.get("family_name"),
            avatar_url=google_claims.get("picture"),
            role=UserRole.STUDENT,
            email_verified=bool(google_claims.get("email_verified")),
        )
        db.add(user)
        await db.flush()
        db.add(UserXp(user_id=user.id, total_xp=0, level=1, streak_days=1))

    if not account:
        db.add(
            AuthAccount(
                user_id=user.id,
                provider="google",
                provider_account_id=sub,
                access_token=google_claims.get("access_token"),
                refresh_token=google_claims.get("refresh_token"),
            )
        )
        await db.flush()

    return await _issue_token_pair(db, user, user_agent=user_agent, ip_address=ip_address)


async def login_or_create_telegram_user(
    db: AsyncSession,
    tg_data: dict,
    link_user: User | None = None,
    user_agent: str | None = None,
    ip_address: str | None = None,
) -> dict:
    tg_id = tg_data["telegram_id"]
    existing_tg = (await db.execute(select(TelegramAccount).where(TelegramAccount.telegram_id == tg_id))).scalar_one_or_none()

    if link_user:
        if existing_tg and existing_tg.user_id != link_user.id:
            raise AppError("Bu Telegram hisobi boshqa foydalanuvchiga ulangan", status_code=409)
        if not existing_tg:
            db.add(
                TelegramAccount(
                    user_id=link_user.id,
                    telegram_id=tg_id,
                    username=tg_data.get("username"),
                    first_name=tg_data.get("first_name"),
                    last_name=tg_data.get("last_name"),
                    photo_url=tg_data.get("photo_url"),
                    chat_id=tg_id,
                )
            )
            await db.flush()
        return {"linked": True, "telegram_id": tg_id, "user": serialize_user(link_user)}

    if existing_tg:
        user = (await db.execute(select(User).where(User.id == existing_tg.user_id))).scalar_one()
    else:
        tg_username = tg_data.get("username") or f"tg_{tg_id}"
        username = f"{tg_username.lower()}_{secrets.token_hex(2)}"
        full_name = f"{tg_data.get('first_name', '')} {tg_data.get('last_name', '')}".strip() or tg_username
        user = User(
            username=username,
            full_name=full_name,
            first_name=tg_data.get("first_name"),
            last_name=tg_data.get("last_name"),
            avatar_url=tg_data.get("photo_url"),
            role=UserRole.STUDENT,
            email_verified=False,
        )
        db.add(user)
        await db.flush()
        db.add(UserXp(user_id=user.id, total_xp=0, level=1, streak_days=1))
        db.add(
            TelegramAccount(
                user_id=user.id,
                telegram_id=tg_id,
                username=tg_data.get("username"),
                first_name=tg_data.get("first_name"),
                last_name=tg_data.get("last_name"),
                photo_url=tg_data.get("photo_url"),
                chat_id=tg_id,
            )
        )
        await db.flush()

    return await _issue_token_pair(db, user, user_agent=user_agent, ip_address=ip_address)
