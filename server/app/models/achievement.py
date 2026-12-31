from datetime import date
import uuid
from sqlalchemy import Date, ForeignKey, Integer, String, UniqueConstraint, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base, UUIDTimestampMixin


class UserXp(Base, UUIDTimestampMixin):
    __tablename__ = "user_xp"

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True, nullable=False)
    total_xp: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    level: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    streak_days: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    last_activity_date: Mapped[date | None] = mapped_column(Date, nullable=True)


class XpLedger(Base, UUIDTimestampMixin):
    """Idempotent XP ledger preventing duplicate XP farming for the same action."""
    __tablename__ = "xp_ledger"
    __table_args__ = (UniqueConstraint("user_id", "action_key", name="uq_user_xp_action"),)

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    action_key: Mapped[str] = mapped_column(String(128), nullable=False)
    amount: Mapped[int] = mapped_column(Integer, nullable=False)


class Achievement(Base, UUIDTimestampMixin):
    __tablename__ = "achievements"

    code: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    description: Mapped[str] = mapped_column(String(300), default="", nullable=False)
    xp_reward: Mapped[int] = mapped_column(Integer, default=50, nullable=False)


class UserAchievement(Base, UUIDTimestampMixin):
    __tablename__ = "user_achievements"
    __table_args__ = (UniqueConstraint("user_id", "achievement_id", name="uq_user_achievement"),)

    user_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    achievement_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("achievements.id", ondelete="CASCADE"), index=True, nullable=False)
