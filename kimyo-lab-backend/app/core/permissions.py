from collections.abc import Callable
import uuid
from fastapi import Depends, Request
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
import jwt

from app.core.exceptions import AppError
from app.core.security import decode_token
from app.database.connection import get_db
from app.models.user import User, UserRole, UserStatus


async def get_current_user(request: Request, db: AsyncSession = Depends(get_db)) -> User:
    token: str | None = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header[7:].strip()
    if not token:
        token = request.cookies.get("kimyolab_access")

    if not token:
        raise AppError("Avtorizatsiyadan o‘tish talab qilinadi", status_code=401)

    try:
        payload = decode_token(token)
    except jwt.ExpiredSignatureError as exc:
        raise AppError("Token muddati tugagan", status_code=401) from exc
    except jwt.InvalidTokenError as exc:
        raise AppError("Yaroqsiz token", status_code=401) from exc

    if payload.get("type") != "access" or not payload.get("sub"):
        raise AppError("Yaroqsiz access token", status_code=401)

    try:
        user_uuid = uuid.UUID(str(payload["sub"]))
    except ValueError as exc:
        raise AppError("Yaroqsiz foydalanuvchi identifikatori", status_code=401) from exc

    result = await db.execute(select(User).where(User.id == user_uuid))
    user = result.scalar_one_or_none()
    if not user or not user.is_active or user.status != UserStatus.ACTIVE:
        raise AppError("Foydalanuvchi topilmadi yoki bloklangan", status_code=401)
    return user


def require_roles(*allowed: UserRole) -> Callable:
    async def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed:
            raise AppError("Ushbu amal uchun ruxsatingiz yetarli emas", status_code=403)
        return user

    return checker
