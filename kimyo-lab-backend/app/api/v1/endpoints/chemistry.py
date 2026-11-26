from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import AppError, api_ok
from app.core.permissions import get_current_user, require_roles
from app.database.connection import get_db
from app.models.chemistry import ChemicalElement, ChemicalReaction, Molecule
from app.models.laboratory import LabExperiment, LabSession
from app.models.user import User, UserRole
from app.services.chemistry_engine import (
    balance_equation,
    calc_concentration,
    calc_dilution,
    calc_gas_law,
    calc_limiting_reagent,
    calc_molar_mass,
    calc_moles,
    calc_percentage_yield,
    calc_ph,
    parse_formula,
)

router = APIRouter(tags=["Chemistry, Calculator, Reactions, Molecules & Lab"])


# ───────────── Periodic Table ─────────────


@router.get("/chemistry/elements")
async def list_elements(category: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(ChemicalElement).order_by(ChemicalElement.atomic_number)
    if category:
        stmt = stmt.where(ChemicalElement.category == category)
    rows = (await db.execute(stmt)).scalars().all()
    return api_ok(
        [
            {
                "atomic_number": e.atomic_number,
                "symbol": e.symbol,
                "name_uz": e.name_uz,
                "name_en": e.name_en,
                "atomic_mass": e.atomic_mass,
                "electron_configuration": e.electron_configuration,
                "group": e.group_num,
                "period": e.period,
                "block": e.block,
                "category": e.category,
                "oxidation_states": e.oxidation_states,
            }
            for e in rows
        ]
    )


@router.get("/chemistry/elements/search")
async def search_elements(q: str = Query(min_length=1), db: AsyncSession = Depends(get_db)):
    pattern = f"%{q.strip()}%"
    rows = (
        await db.execute(
            select(ChemicalElement).where(
                or_(
                    ChemicalElement.symbol.ilike(pattern),
                    ChemicalElement.name_uz.ilike(pattern),
                    ChemicalElement.name_en.ilike(pattern),
                )
            )
        )
    ).scalars().all()
    return api_ok([{"atomic_number": e.atomic_number, "symbol": e.symbol, "name_uz": e.name_uz, "atomic_mass": e.atomic_mass} for e in rows])


@router.get("/chemistry/elements/categories")
async def element_categories(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(ChemicalElement.category).distinct())).scalars().all()
    return api_ok(sorted(rows))


@router.get("/chemistry/elements/compare")
async def compare_elements(first: int = Query(..., ge=1, le=118), second: int = Query(..., ge=1, le=118), db: AsyncSession = Depends(get_db)):
    rows = (
        await db.execute(select(ChemicalElement).where(ChemicalElement.atomic_number.in_([first, second])))
    ).scalars().all()
    return api_ok(
        [
            {
                "atomic_number": e.atomic_number,
                "symbol": e.symbol,
                "name_uz": e.name_uz,
                "atomic_mass": e.atomic_mass,
                "electron_configuration": e.electron_configuration,
                "period": e.period,
                "group": e.group_num,
                "category": e.category,
            }
            for e in rows
        ]
    )


@router.get("/chemistry/elements/{atomic_number}")
async def get_element(atomic_number: int, db: AsyncSession = Depends(get_db)):
    e = (await db.execute(select(ChemicalElement).where(ChemicalElement.atomic_number == atomic_number))).scalar_one_or_none()
    if not e:
        raise AppError("Element topilmadi", status_code=404)
    return api_ok(
        {
            "atomic_number": e.atomic_number,
            "symbol": e.symbol,
            "name_uz": e.name_uz,
            "name_en": e.name_en,
            "atomic_mass": e.atomic_mass,
            "electron_configuration": e.electron_configuration,
            "group": e.group_num,
            "period": e.period,
            "block": e.block,
            "category": e.category,
            "oxidation_states": e.oxidation_states,
            "density": e.density,
            "melting_point_k": e.melting_point_k,
            "boiling_point_k": e.boiling_point_k,
            "discovery_info": e.discovery_info,
        }
    )


# ───────────── Calculator Pro ─────────────


class FormulaBody(BaseModel):
    formula: str


class MolesBody(BaseModel):
    mass_g: float
    formula: str


class ConcentrationBody(BaseModel):
    moles: float
    volume_l: float


class DilutionBody(BaseModel):
    c1: float
    v1: float
    c2: float | None = None
    v2: float | None = None


class GasLawBody(BaseModel):
    p_kpa: float | None = None
    v_l: float | None = None
    n_mol: float | None = None
    t_k: float | None = None


class PhBody(BaseModel):
    h_concentration: float


class LimitingBody(BaseModel):
    formula_a: str
    mass_a: float
    coeff_a: int = Field(ge=1)
    formula_b: str
    mass_b: float
    coeff_b: int = Field(ge=1)
    product_formula: str
    product_coeff: int = Field(ge=1)


class YieldBody(BaseModel):
    actual_mass: float
    theoretical_mass: float


class EquationBody(BaseModel):
    equation: str


@router.post("/calculator/molar-mass")
async def api_molar_mass(body: FormulaBody):
    return api_ok(calc_molar_mass(body.formula))


@router.post("/calculator/moles")
async def api_moles(body: MolesBody):
    return api_ok(calc_moles(body.mass_g, body.formula))


@router.post("/calculator/concentration")
async def api_concentration(body: ConcentrationBody):
    return api_ok(calc_concentration(body.moles, body.volume_l))


@router.post("/calculator/dilution")
async def api_dilution(body: DilutionBody):
    return api_ok(calc_dilution(body.c1, body.v1, body.c2, body.v2))


@router.post("/calculator/gas-law")
async def api_gas_law(body: GasLawBody):
    return api_ok(calc_gas_law(body.p_kpa, body.v_l, body.n_mol, body.t_k))


@router.post("/calculator/ph")
async def api_ph(body: PhBody):
    return api_ok(calc_ph(body.h_concentration))


@router.post("/calculator/stoichiometry")
@router.post("/calculator/limiting-reagent")
async def api_limiting(body: LimitingBody):
    return api_ok(
        calc_limiting_reagent(
            body.formula_a, body.mass_a, body.coeff_a,
            body.formula_b, body.mass_b, body.coeff_b,
            body.product_formula, body.product_coeff,
        )
    )


@router.post("/calculator/percentage-yield")
async def api_yield(body: YieldBody):
    return api_ok(calc_percentage_yield(body.actual_mass, body.theoretical_mass))


@router.post("/calculator/equation-balance")
async def api_balance(body: EquationBody):
    return api_ok(balance_equation(body.equation))


# ───────────── Reaction Encyclopedia ─────────────


class ReactionCreateBody(BaseModel):
    name: str
    balanced_equation: str
    reactants: list[str]
    products: list[str]
    reaction_type: str
    conditions: str = ""
    observation: str = ""
    explanation: str = ""
    safety_warnings: str = ""


@router.get("/reactions")
async def list_reactions(reaction_type: str | None = None, db: AsyncSession = Depends(get_db)):
    stmt = select(ChemicalReaction).order_by(ChemicalReaction.name)
    if reaction_type:
        stmt = stmt.where(ChemicalReaction.reaction_type == reaction_type)
    rows = (await db.execute(stmt)).scalars().all()
    return api_ok(
        [
            {
                "id": str(r.id),
                "name": r.name,
                "balanced_equation": r.balanced_equation,
                "reactants": r.reactants,
                "products": r.products,
                "reaction_type": r.reaction_type,
                "conditions": r.conditions,
                "observation": r.observation,
                "explanation": r.explanation,
                "safety_warnings": r.safety_warnings,
            }
            for r in rows
        ]
    )


@router.get("/reactions/search")
async def search_reactions(q: str = Query(min_length=1), db: AsyncSession = Depends(get_db)):
    pat = f"%{q.strip()}%"
    rows = (
        await db.execute(
            select(ChemicalReaction).where(
                or_(ChemicalReaction.name.ilike(pat), ChemicalReaction.balanced_equation.ilike(pat))
            )
        )
    ).scalars().all()
    return api_ok([{"id": str(r.id), "name": r.name, "balanced_equation": r.balanced_equation, "reaction_type": r.reaction_type} for r in rows])


@router.post("/reactions")
async def create_reaction(
    body: ReactionCreateBody,
    _admin: User = Depends(require_roles(UserRole.TEACHER, UserRole.SCHOOL_ADMIN, UserRole.SUPER_ADMIN)),
    db: AsyncSession = Depends(get_db),
):
    row = ChemicalReaction(**body.model_dump())
    db.add(row)
    await db.flush()
    return api_ok({"id": str(row.id), "name": row.name}, status_code=201)


# ───────────── 3D Molecule Studio ─────────────


@router.post("/molecules/analyze")
async def analyze_molecule(body: FormulaBody):
    mr = calc_molar_mass(body.formula)
    atoms = parse_formula(body.formula)
    return api_ok({"formula": body.formula, "molecular_mass": mr["result"], "atoms": atoms, "composition": mr["breakdown"]})


@router.get("/molecules/search")
async def search_molecules(q: str = Query(default=""), db: AsyncSession = Depends(get_db)):
    stmt = select(Molecule)
    if q.strip():
        pat = f"%{q.strip()}%"
        stmt = stmt.where(or_(Molecule.name_uz.ilike(pat), Molecule.formula.ilike(pat)))
    rows = (await db.execute(stmt)).scalars().all()
    return api_ok(
        [
            {
                "id": str(m.id),
                "slug": m.slug,
                "name_uz": m.name_uz,
                "formula": m.formula,
                "molecular_mass": m.molecular_mass,
                "geometry": m.geometry,
                "atoms": m.atoms_json,
                "bonds": m.bonds_json,
            }
            for m in rows
        ]
    )


# ───────────── Virtual Laboratory ─────────────


class LabSessionStartBody(BaseModel):
    experiment_slug: str | None = None
    mode: str = "practice"


class LabRunBody(BaseModel):
    reagents: list[str]
    heated: bool = False


@router.get("/lab/experiments")
async def list_lab_experiments(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(LabExperiment))).scalars().all()
    return api_ok(
        [
            {
                "id": str(e.id),
                "slug": e.slug,
                "title": e.title,
                "description": e.description,
                "reagents": e.reagents,
                "steps": e.steps_json,
                "expected_equation": e.expected_equation,
                "safety_warning": e.safety_warning,
            }
            for e in rows
        ]
    )


@router.post("/lab/sessions")
async def start_lab_session(body: LabSessionStartBody, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    exp = None
    if body.experiment_slug:
        exp = (await db.execute(select(LabExperiment).where(LabExperiment.slug == body.experiment_slug))).scalar_one_or_none()
    session = LabSession(user_id=user.id, experiment_id=exp.id if exp else None, mode=body.mode, status="in_progress")
    db.add(session)
    await db.flush()
    return api_ok({"session_id": str(session.id), "status": session.status}, status_code=201)


@router.post("/lab/sessions/{session_id}/complete")
async def complete_lab_session(
    session_id: str,
    body: LabRunBody,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    sess = (await db.execute(select(LabSession).where(LabSession.id == session_id, LabSession.user_id == user.id))).scalar_one_or_none()
    if not sess:
        raise AppError("Laboratoriya sessiyasi topilmadi", status_code=404)
    sess.status = "completed"
    sess.success = True
    sess.score = 100
    sess.actions_log = [{"reagents": body.reagents, "heated": body.heated}]
    await db.flush()
    return api_ok({"session_id": str(sess.id), "score": sess.score, "status": sess.status})


@router.get("/lab/history")
async def lab_history(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(LabSession).where(LabSession.user_id == user.id).order_by(LabSession.created_at.desc()).limit(30))).scalars().all()
    return api_ok([{"id": str(s.id), "mode": s.mode, "status": s.status, "score": s.score, "created_at": s.created_at.isoformat()} for s in rows])
