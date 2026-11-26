import base64
import hashlib
import hmac

from app.core.config import get_settings
from app.core.exceptions import AppError


def verify_click_signature(payload: dict) -> bool:
    """Verifies Click PREPARE/COMPLETE MD5 signature per official Click Merchant API."""
    settings = get_settings()
    if not settings.CLICK_SECRET_KEY:
        raise AppError("Click to‘lov tizimi sozlanmagan (CLICK_SECRET_KEY yo‘q)", status_code=503)

    sign_string = str(payload.get("sign_string") or "")
    click_trans_id = str(payload.get("click_trans_id") or "")
    service_id = str(payload.get("service_id") or "")
    merchant_trans_id = str(payload.get("merchant_trans_id") or "")
    merchant_prepare_id = str(payload.get("merchant_prepare_id") or "")
    amount = str(payload.get("amount") or "")
    action = str(payload.get("action") or "")
    sign_time = str(payload.get("sign_time") or "")

    raw = f"{click_trans_id}{service_id}{settings.CLICK_SECRET_KEY}{merchant_trans_id}{merchant_prepare_id if action == '1' else ''}{amount}{action}{sign_time}"
    expected = hashlib.md5(raw.encode("utf-8")).hexdigest()
    return hmac.compare_digest(expected, sign_string)


def verify_payme_auth(authorization_header: str | None) -> bool:
    """Verifies Payme Merchant API Basic Auth header (`Paycom:<secret_key>`)."""
    settings = get_settings()
    if not settings.PAYME_SECRET_KEY:
        raise AppError("Payme to‘lov tizimi sozlanmagan (PAYME_SECRET_KEY yo‘q)", status_code=503)
    if not authorization_header or not authorization_header.startswith("Basic "):
        return False
    try:
        decoded = base64.b64decode(authorization_header[6:].strip()).decode("utf-8")
        _, key = decoded.split(":", 1)
    except Exception:
        return False
    return hmac.compare_digest(key, settings.PAYME_SECRET_KEY)


def verify_uzum_signature(raw_body: bytes, signature_header: str | None) -> bool:
    """Verifies Uzum Bank HMAC-SHA256 webhook signature."""
    settings = get_settings()
    if not settings.UZUM_SECRET_KEY:
        raise AppError("Uzum to‘lov tizimi sozlanmagan (UZUM_SECRET_KEY yo‘q)", status_code=503)
    if not signature_header:
        return False
    expected = hmac.new(settings.UZUM_SECRET_KEY.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header.strip())
