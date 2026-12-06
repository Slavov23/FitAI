
import uuid
from datetime import date, datetime

from sqlalchemy import (
    ForeignKey,
    Integer,
    Float,
    String,
    Date,
    DateTime,
    JSON,
    func
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class UserProfile(Base):

    __tablename__ = "user_profiles"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )

    height_cm: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    current_weight_kg: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    birth_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True
    )

    fitness_goal: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    training_location: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    available_equipment: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
