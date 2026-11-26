from sqlalchemy import Float, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, UUIDTimestampMixin


class ChemicalElement(Base, UUIDTimestampMixin):
    __tablename__ = "chemical_elements"

    atomic_number: Mapped[int] = mapped_column(Integer, unique=True, index=True, nullable=False)
    symbol: Mapped[str] = mapped_column(String(8), unique=True, index=True, nullable=False)
    name_uz: Mapped[str] = mapped_column(String(80), nullable=False)
    name_en: Mapped[str] = mapped_column(String(80), nullable=False)
    atomic_mass: Mapped[float] = mapped_column(Float, nullable=False)
    electron_configuration: Mapped[str] = mapped_column(String(120), nullable=False)
    group_num: Mapped[int | None] = mapped_column(Integer, nullable=True)
    period: Mapped[int] = mapped_column(Integer, nullable=False)
    block: Mapped[str] = mapped_column(String(4), nullable=False)
    category: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    oxidation_states: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    density: Mapped[float | None] = mapped_column(Float, nullable=True)
    melting_point_k: Mapped[float | None] = mapped_column(Float, nullable=True)
    boiling_point_k: Mapped[float | None] = mapped_column(Float, nullable=True)
    discovery_info: Mapped[str] = mapped_column(String(255), default="", nullable=False)


class ChemicalReaction(Base, UUIDTimestampMixin):
    __tablename__ = "chemical_reactions"

    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    balanced_equation: Mapped[str] = mapped_column(String(300), nullable=False, index=True)
    reactants: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    products: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    reaction_type: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    conditions: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    temperature: Mapped[str | None] = mapped_column(String(64), nullable=True)
    catalyst: Mapped[str | None] = mapped_column(String(64), nullable=True)
    observation: Mapped[str] = mapped_column(Text, default="", nullable=False)
    explanation: Mapped[str] = mapped_column(Text, default="", nullable=False)
    safety_warnings: Mapped[str] = mapped_column(Text, default="", nullable=False)


class Molecule(Base, UUIDTimestampMixin):
    __tablename__ = "molecules"

    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    name_uz: Mapped[str] = mapped_column(String(120), nullable=False)
    formula: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    molecular_mass: Mapped[float] = mapped_column(Float, nullable=False)
    smiles: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    inchi: Mapped[str] = mapped_column(String(512), default="", nullable=False)
    geometry: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    atoms_json: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
    bonds_json: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
    functional_groups: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
