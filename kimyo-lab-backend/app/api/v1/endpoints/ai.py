from datetime import timedelta
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError, api_ok
from app.core.permissions import get_current_user
from app.database.base import utcnow
from app.database.connection import get_db
from app.integrations.ai.provider import solve_chemistry_problem
from app.models.ai import AiConversation, AiMessage, AiUsage
from app.models.user import User
from app.services.chemistry_engine import balance_equation, calc_molar_mass

router = APIRouter(prefix="/ai", tags=["AI Chemistry Solver"])

DAILY_FREE_LIMIT = 30


class AiSolveBody(BaseModel):
    prompt: str = Field(min_length=2, max_length=4000)
    mode: str = "solver"
    image_base64: str | None = None


class BalanceBody(BaseModel):
    equation: str


class FormulaAnalyzeBody(BaseModel):
    formula: str


async def _enforce_usage_limit(db: AsyncSession, user: User, action: str) -> None:
    since = utcnow() - timedelta(days=1)
    used = (
        await db.execute(select(func.count(AiUsage.id)).where(AiUsage.user_id == user.id, AiUsage.created_at >= since))
    ).scalar_one()
    if used >= DAILY_FREE_LIMIT:
        raise AppError("Kunlik AI so‘rovlar limiti tugadi. Pro tarifiga o‘ting.", status_code=429)
    db.add(AiUsage(user_id=user.id, action=action, tokens_used=1))


@router.post("/solve")
@router.post("/solve/image")
@router.post("/explain")
async def ai_solve(body: AiSolveBody, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await _enforce_usage_limit(db, user, body.mode)
    result = await solve_chemistry_problem(body.prompt, mode=body.mode, image_base64=body.image_base64)

    conv = AiConversation(user_id=user.id, mode=body.mode, title=body.prompt[:80])
    db.add(conv)
    await db.flush()
    db.add(AiMessage(conversation_id=conv.id, role="user", content=body.prompt))
    db.add(AiMessage(conversation_id=conv.id, role="assistant", content=result["answer"]))
    await db.flush()

    return api_ok({"conversation_id": str(conv.id), **result})


@router.post("/balance-equation")
async def ai_balance(body: BalanceBody, user: User = Depends(get_current_user)):
    return api_ok(balance_equation(body.equation))


@router.post("/analyze-formula")
async def ai_analyze_formula(body: FormulaAnalyzeBody, user: User = Depends(get_current_user)):
    return api_ok(calc_molar_mass(body.formula))


@router.get("/history")
async def ai_history(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (
        await db.execute(
            select(AiConversation).where(AiConversation.user_id == user.id).order_by(AiConversation.created_at.desc()).limit(30)
        )
    ).scalars().all()
    return api_ok([{"id": str(c.id), "mode": c.mode, "title": c.title, "created_at": c.created_at.isoformat()} for c in rows])


@router.get("/conversations/{conversation_id}")
async def ai_conversation_detail(conversation_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    conv = (
        await db.execute(select(AiConversation).where(AiConversation.id == conversation_id, AiConversation.user_id == user.id))
    ).scalar_one_or_none()
    if not conv:
        raise AppError("Suhbat topilmadi", status_code=404)
    msgs = (await db.execute(select(AiMessage).where(AiMessage.conversation_id == conv.id).order_by(AiMessage.created_at))).scalars().all()
    return api_ok(
        {
            "id": str(conv.id),
            "title": conv.title,
            "mode": conv.mode,
            "messages": [{"role": m.role, "content": m.content, "created_at": m.created_at.isoformat()} for m in msgs],
        }
    )


@router.delete("/conversations/{conversation_id}")
async def ai_conversation_delete(conversation_id: str, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    await db.execute(delete(AiConversation).where(AiConversation.id == conversation_id, AiConversation.user_id == user.id))
    return api_ok({}, message="Suhbat o‘chirildi")
