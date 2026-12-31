import hashlib
import hmac
import time
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import AppError

MAX_AUTH_AGE_SECONDS = 86_400  # 24 hours


def verify_telegram_login_payload(data: dict[str, Any], bot_token: str | None = None) -> dict[str, Any]:
    """
    Officially verifies Telegram Login Widget data using HMAC-SHA256.
    Rejects unverified username/id logins, tampered hashes, or expired auth_date.
    """
    settings = get_settings()
    token = bot_token or settings.TELEGRAM_BOT_TOKEN
    if not token:
        raise AppError(
            "Telegram Bot sozlanmagan. Backend .env faylida TELEGRAM_BOT_TOKEN kiriting.",
            status_code=503,
        )

    received_hash = str(data.get("hash") or "").strip()
    if not received_hash:
        raise AppError("Telegram autentifikatsiya imzosi (hash) yo‘q", status_code=400)

    try:
        auth_date = int(data.get("auth_date", 0))
        telegram_id = int(data.get("id", 0))
    except (TypeError, ValueError) as exc:
        raise AppError("Telegram id yoki auth_date noto‘g‘ri formatda", status_code=400) from exc

    if telegram_id <= 0:
        raise AppError("Yaroqsiz Telegram ID", status_code=400)

    if abs(int(time.time()) - auth_date) > MAX_AUTH_AGE_SECONDS:
        raise AppError("Telegram login ma'lumotining vaqti eskirgan", status_code=401)

    check_fields = {
        k: v for k, v in data.items() if k != "hash" and v is not None and v != ""
    }
    data_check_string = "\n".join(f"{k}={check_fields[k]}" for k in sorted(check_fields.keys()))
    secret_key = hashlib.sha256(token.encode("utf-8")).digest()
    computed_hash = hmac.new(secret_key, data_check_string.encode("utf-8"), hashlib.sha256).hexdigest()

    if not hmac.compare_digest(computed_hash, received_hash):
        raise AppError("Telegram autentifikatsiya imzosi noto‘g‘ri", status_code=401)

    return {
        "telegram_id": telegram_id,
        "username": data.get("username"),
        "first_name": data.get("first_name") or "",
        "last_name": data.get("last_name") or "",
        "photo_url": data.get("photo_url"),
        "auth_date": auth_date,
    }


async def send_telegram_message(chat_id: int, text: str) -> bool:
    settings = get_settings()
    if not settings.TELEGRAM_BOT_TOKEN:
        return False
    url = f"https://api.telegram.org/bot{settings.TELEGRAM_BOT_TOKEN}/sendMessage"
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json={"chat_id": chat_id, "text": text, "parse_mode": "HTML"})
            return resp.status_code == 200
    except httpx.HTTPError:
        return False


async def handle_telegram_webhook_update(update: dict[str, Any]) -> dict[str, Any]:
    message = update.get("message") or {}
    chat = message.get("chat") or {}
    chat_id = chat.get("id")
    text = str(message.get("text") or "").strip()

    if not chat_id:
        return {"handled": False}

    settings = get_settings()
    if text.startswith("/start"):
        reply = (
            "🧪 <b>Kimyo-Lab (@KimyoLabBot)</b> ga xush kelibsiz!\n\n"
            f"Platformaga kirish: {settings.FRONTEND_URL}\n"
            "• Virtual laboratoriya va 3D molekulalar\n"
            "• AI Kimyo Ustoz va Masala Yechuvchi\n"
            "• DTM/BMB, Milliy sertifikat va Olimpiada testlari\n\n"
            "Test natijalari va bildirishnomalarni olish uchun profilingizda Telegram hisobingizni ulang."
        )
        await send_telegram_message(chat_id, reply)
        return {"handled": True, "command": "/start"}

    if text.startswith("/help"):
        await send_telegram_message(
            chat_id,
            "Yordam buyruqlari:\n/start — Boshlash\n/help — Yordam\nSavollar uchun sayt orqali AI Ustozga murojaat qiling.",
        )
        return {"handled": True, "command": "/help"}

    return {"handled": True, "command": "message"}
