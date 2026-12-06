
import uuid
from datetime import datetime

from sqlalchemy import (
    ForeignKey,
    String,
    Float,
    DateTime,
    Uuid,
    func
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class NutritionEntry(Base):

    __tablename__ = "nutrition_entries"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    food_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    quantity_g: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    calories: Mapped[float] = mapped_column(
        Float,
        nullable=False
    )

    protein: Mapped[float] = mapped_column(
        Float,
        default=0,
        nullable=False
    )

    carbohydrates: Mapped[float] = mapped_column(
        Float,
        default=0,
        nullable=False
    )

    fat: Mapped[float] = mapped_column(
        Float,
        default=0,
        nullable=False
    )

    meal_type: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    consumed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
