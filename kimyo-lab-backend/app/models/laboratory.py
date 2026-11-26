import uuid
from sqlalchemy import Boolean, ForeignKey, Integer, JSON, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, UUIDTimestampMixin


class LabExperiment(Base, UUIDTimestampMixin):
    __tablename__ = "lab_experiments"

    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    reagents: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    steps_json: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    expected_equation: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    safety_warning: Mapped[str] = mapped_column(Text, default="Virtual simulyatsiya. Real laboratoriyada himoya ko‘zoynagi va qo‘lqop taqing.", nullable=False)


class LabSession(Base, UUIDTimestampMixin):
    __tablename__ = "lab_sessions"

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    experiment_id: Mapped[uuid.UUID | None] = mapped_column(Uuid(as_uuid=True), ForeignKey("lab_experiments.id", ondelete="SET NULL"), nullable=True)
    mode: Mapped[str] = mapped_column(String(32), default="practice", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="in_progress", nullable=False)
    actions_log: Mapped[list[dict]] = mapped_column(JSON, default=list, nullable=False)
    score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    success: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    observation: Mapped[str] = mapped_column(Text, default="", nullable=False)
