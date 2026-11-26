from datetime import timedelta
from pathlib import Path
import secrets
import uuid

from fastapi import APIRouter, Depends, File, Header, Request, UploadFile
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.exceptions import AppError, api_ok
from app.core.permissions import get_current_user, require_roles
from app.database.base import utcnow
from app.database.connection import get_db
from app.integrations.payments.providers import (
    verify_click_signature,
    verify_payme_auth,
    verify_uzum_signature,
)
from app.models.notification import AuditLog
from app.models.payment import Payment, SubscriptionPlan, UserSubscription
from app.models.user import User, UserRole, UserStatus
from app.services.auth_service import serialize_user

router = APIRouter(tags=["Payments, Subscriptions, Files & Super Admin"])

ALLOWED_MIME_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
}


# ───────────── Subscriptions & Payments ─────────────


class CheckoutBody(BaseModel):
    plan_code: str
    provider: str  # click | payme | uzum


@router.get("/subscriptions/plans")
async def list_plans(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.is_active.is_(True)))).scalars().all()
    return api_ok(
        [
            {
                "id": str(p.id),
                "code": p.code,
                "name": p.name,
                "price_uzs": p.price_uzs,
                "duration_days": p.duration_days,
                "ai_daily_limit": p.ai_daily_limit,
                "features": p.features_json,
            }
            for p in rows
        ]
    )


@router.get("/subscriptions/current")
async def current_subscription(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    sub = (
        await db.execute(
            select(UserSubscription)
            .where(UserSubscription.user_id == user.id, UserSubscription.status == "active")
            .order_by(UserSubscription.created_at.desc())
        )
    ).scalar_one_or_none()
    if not sub:
        return api_ok({"plan": "FREE", "status": "active"})
    return api_ok({"id": str(sub.id), "plan_id": str(sub.plan_id), "status": sub.status, "ends_at": sub.ends_at.isoformat() if sub.ends_at else None})


@router.post("/subscriptions/checkout")
async def create_checkout(body: CheckoutBody, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if body.provider not in ("click", "payme", "uzum"):
        raise AppError("To‘lov provayderi faqat click, payme yoki uzum bo‘lishi kerak", status_code=422)
    plan = (await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.code == body.plan_code.upper()))).scalar_one_or_none()
    if not plan:
        raise AppError("Tarif rejasi topilmadi", status_code=404)

    payment = Payment(
        user_id=user.id,
        plan_id=plan.id,
        provider=body.provider,
        amount_uzs=plan.price_uzs,
        status="pending",
        idempotency_key=secrets.token_hex(16),
    )
    db.add(payment)
    await db.flush()
    return api_ok(
        {
            "payment_id": str(payment.id),
            "provider": payment.provider,
            "amount_uzs": payment.amount_uzs,
            "status": payment.status,
            "message": "To‘lov kutilmoqda. Obuna faqat provayder webhook tasdiqlagandan so‘ng faollashadi.",
        },
        status_code=201,
    )


async def _activate_paid_subscription(db: AsyncSession, payment: Payment) -> None:
    if payment.status == "paid":
        return  # Idempotent
    plan = (await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.id == payment.plan_id))).scalar_one()
    payment.status = "paid"
    now = utcnow()
    db.add(
        UserSubscription(
            user_id=payment.user_id,
            plan_id=payment.plan_id,
            status="active",
            starts_at=now,
            ends_at=now + timedelta(days=plan.duration_days),
        )
    )
    await db.flush()


@router.post("/payments/click/callback")
async def click_callback(request: Request, db: AsyncSession = Depends(get_db)):
    payload = await request.json()
    if not verify_click_signature(payload):
        raise AppError("Click imzosi noto‘g‘ri", status_code=401)
    payment_id = payload.get("merchant_trans_id")
    payment = (await db.execute(select(Payment).where(Payment.id == payment_id))).scalar_one_or_none()
    if not payment:
        raise AppError("To‘lov topilmadi", status_code=404)
    if str(payload.get("action")) == "1":
        payment.external_id = str(payload.get("click_trans_id"))
        payment.raw_payload = payload
        await _activate_paid_subscription(db, payment)
    return api_ok({"error": 0, "error_note": "Success"})


@router.post("/payments/payme/callback")
async def payme_callback(request: Request, authorization: str | None = Header(default=None), db: AsyncSession = Depends(get_db)):
    if not verify_payme_auth(authorization):
        raise AppError("Payme avtorizatsiyasi noto‘g‘ri", status_code=401)
    payload = await request.json()
    method = payload.get("method")
    params = payload.get("params") or {}
    if method == "PerformTransaction":
        payment_id = (params.get("account") or {}).get("payment_id")
        payment = (await db.execute(select(Payment).where(Payment.id == payment_id))).scalar_one_or_none()
        if payment:
            payment.external_id = str(params.get("id"))
            payment.raw_payload = payload
            await _activate_paid_subscription(db, payment)
    return api_ok({"result": {"state": 2}})


@router.post("/payments/uzum/callback")
async def uzum_callback(request: Request, x_signature: str | None = Header(default=None), db: AsyncSession = Depends(get_db)):
    raw = await request.body()
    if not verify_uzum_signature(raw, x_signature):
        raise AppError("Uzum imzosi noto‘g‘ri", status_code=401)
    payload = await request.json()
    payment_id = payload.get("order_id")
    payment = (await db.execute(select(Payment).where(Payment.id == payment_id))).scalar_one_or_none()
    if payment and payload.get("status") == "CONFIRMED":
        payment.external_id = str(payload.get("trans_id"))
        payment.raw_payload = payload
        await _activate_paid_subscription(db, payment)
    return api_ok({"status": "OK"})


@router.get("/payments/history")
async def payment_history(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(Payment).where(Payment.user_id == user.id).order_by(Payment.created_at.desc()))).scalars().all()
    return api_ok([{"id": str(p.id), "provider": p.provider, "amount_uzs": p.amount_uzs, "status": p.status, "created_at": p.created_at.isoformat()} for p in rows])


# ───────────── Secure File Upload ─────────────


@router.post("/files/upload")
async def upload_file(file: UploadFile = File(...), user: User = Depends(get_current_user)):
    settings = get_settings()
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise AppError("Faqat JPG, PNG, WEBP va PDF fayllarga ruxsat beriladi", status_code=415)
    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise AppError(f"Fayl hajmi {settings.MAX_UPLOAD_MB} MB dan oshmasligi kerak", status_code=413)

    ext = ALLOWED_MIME_TYPES[file.content_type]
    safe_name = f"{uuid.uuid4().hex}{ext}"
    upload_dir = Path(settings.UPLOAD_DIR) / str(user.id)
    upload_dir.mkdir(parents=True, exist_ok=True)
    target = upload_dir / safe_name
    target.write_bytes(content)
    return api_ok({"file_id": safe_name, "size_bytes": len(content), "mime_type": file.content_type}, status_code=201)


# ───────────── Super Admin Panel ─────────────


class AdminUserPatchBody(BaseModel):
    role: UserRole | None = None
    is_active: bool | None = None
    status: UserStatus | None = None


@router.get("/admin/dashboard")
@router.get("/admin/statistics")
async def admin_dashboard(
    _admin: User = Depends(require_roles(UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    users_count = (await db.execute(select(func.count(User.id)))).scalar_one()
    payments_count = (await db.execute(select(func.count(Payment.id)))).scalar_one()
    paid_sum = (await db.execute(select(func.coalesce(func.sum(Payment.amount_uzs), 0)).where(Payment.status == "paid"))).scalar_one()
    return api_ok({"total_users": users_count, "total_payments": payments_count, "revenue_uzs": paid_sum})


@router.get("/admin/users")
async def admin_list_users(
    _admin: User = Depends(require_roles(UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    rows = (await db.execute(select(User).order_by(User.created_at.desc()).limit(100))).scalars().all()
    return api_ok([serialize_user(u) for u in rows])


@router.patch("/admin/users/{user_id}")
async def admin_patch_user(
    user_id: str,
    body: AdminUserPatchBody,
    admin: User = Depends(require_roles(UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    target = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if not target:
        raise AppError("Foydalanuvchi topilmadi", status_code=404)
    if body.role is not None:
        target.role = body.role
    if body.is_active is not None:
        target.is_active = body.is_active
    if body.status is not None:
        target.status = body.status
    db.add(AuditLog(actor_id=admin.id, action="admin.user.update", target_type="user", target_id=str(target.id), details_json=body.model_dump(exclude_none=True, mode="json")))
    await db.flush()
    return api_ok({"user": serialize_user(target)}, message="Foydalanuvchi yangilandi")


@router.get("/admin/audit-logs")
async def admin_audit_logs(
    _admin: User = Depends(require_roles(UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    rows = (await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(100))).scalars().all()
    return api_ok([{"id": str(a.id), "action": a.action, "target_type": a.target_type, "target_id": a.target_id, "created_at": a.created_at.isoformat()} for a in rows])
