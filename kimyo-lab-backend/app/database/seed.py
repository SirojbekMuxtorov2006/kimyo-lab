import asyncio
from sqlalchemy import select

from app.database.base import Base
from app.database.connection import AsyncSessionLocal, engine
from app.models.chemistry import ChemicalElement, ChemicalReaction, Molecule
from app.models.laboratory import LabExperiment
from app.models.payment import SubscriptionPlan


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        plans = [
            ("FREE", "Bepul Tarif", 0, 30, 15, ["Davriy jadval", "Asosiy kalkulyator", "Kunlik 15 ta AI so‘rov"]),
            ("STUDENT_PRO", "O‘quvchi Pro", 39000, 30, 300, ["Cheksiz AI Ustoz", "DTM/Milliy Sertifikat", "Barcha 3D molekulalar"]),
            ("TEACHER_PRO", "O‘qituvchi Pro", 79000, 30, 500, ["Sinflar boshqaruvi", "Test konstruktori", "PDF hisobotlar"]),
            ("SCHOOL_PRO", "Maktab Litsenziyasi", 990000, 30, 5000, ["200+ o‘quvchi", "Maktab admin paneli", "Tenant izolyatsiya"]),
        ]
        for code, name, price, days, limit, feats in plans:
            exists = (await db.execute(select(SubscriptionPlan).where(SubscriptionPlan.code == code))).scalar_one_or_none()
            if not exists:
                db.add(SubscriptionPlan(code=code, name=name, price_uzs=price, duration_days=days, ai_daily_limit=limit, features_json=feats))

        sample_elements = [
            (1, "H", "Vodorod", "Hydrogen", 1.008, "1s¹", 1, 1, "s", "nonmetal", "-1, +1"),
            (6, "C", "Uglerod", "Carbon", 12.011, "1s² 2s² 2p²", 14, 2, "p", "nonmetal", "-4..+4"),
            (7, "N", "Azot", "Nitrogen", 14.007, "1s² 2s² 2p³", 15, 2, "p", "nonmetal", "-3..+5"),
            (8, "O", "Kislorod", "Oxygen", 15.999, "1s² 2s² 2p⁴", 16, 2, "p", "nonmetal", "-2, -1"),
            (11, "Na", "Natriy", "Sodium", 22.99, "[Ne] 3s¹", 1, 3, "s", "alkali", "+1"),
            (17, "Cl", "Xlor", "Chlorine", 35.45, "[Ne] 3s² 3p⁵", 17, 3, "p", "halogen", "-1, +1..+7"),
            (26, "Fe", "Temir", "Iron", 55.845, "[Ar] 3d⁶ 4s²", 8, 4, "d", "transition", "+2, +3"),
        ]
        for z, sym, uz, en, mass, conf, grp, per, blk, cat, ox in sample_elements:
            exists = (await db.execute(select(ChemicalElement).where(ChemicalElement.atomic_number == z))).scalar_one_or_none()
            if not exists:
                db.add(ChemicalElement(atomic_number=z, symbol=sym, name_uz=uz, name_en=en, atomic_mass=mass, electron_configuration=conf, group_num=grp, period=per, block=blk, category=cat, oxidation_states=ox))

        if not (await db.execute(select(ChemicalReaction).where(ChemicalReaction.name == "Ammiak sintezi"))).scalar_one_or_none():
            db.add(
                ChemicalReaction(
                    name="Ammiak sintezi",
                    balanced_equation="N₂ + 3H₂ ⇌ 2NH₃",
                    reactants=["N₂", "H₂"],
                    products=["NH₃"],
                    reaction_type="Birikish",
                    conditions="450 °C, 20 MPa, Fe katalizator",
                    observation="O‘tkir hidli ammiak gazi hosil bo‘ladi.",
                    explanation="Gaber-Bosh sanoat usuli.",
                )
            )

        if not (await db.execute(select(Molecule).where(Molecule.slug == "water"))).scalar_one_or_none():
            db.add(Molecule(slug="water", name_uz="Suv", formula="H2O", molecular_mass=18.015, smiles="O", geometry="Burchakli (104.5°)"))

        if not (await db.execute(select(LabExperiment).where(LabExperiment.slug == "neutralization"))).scalar_one_or_none():
            db.add(LabExperiment(slug="neutralization", title="Kislota va ishqor neytrallanishi", reagents=["HCl", "NaOH", "Phph"], expected_equation="HCl + NaOH → NaCl + H₂O"))

        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed())
