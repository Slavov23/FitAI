
import uuid
from datetime import datetime

from sqlalchemy import (
    String,
    Text,
    Boolean,
    DateTime,
    Float,
    JSON,
    UniqueConstraint,
    func
)
from sqlalchemy.orm import Mapped, mapped_column

from app.database.connection import Base


class Exercise(Base):

    __tablename__ = "exercises"

    __table_args__ = (
        UniqueConstraint(
            "source",
            "source_exercise_id",
            name="uq_exercise_source_id"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4
    )

    # Original dataset information
    source: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="repdb"
    )

    source_exercise_id: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        index=True
    )

    source_license: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        default="RepDB Free Tier License v1.0"
    )

    # Exercise information
    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        index=True
    )

    description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    instructions: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    tips: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    # Classification
    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    body_part: Mapped[str] = mapped_column(
        String(80),
        nullable=False,
        index=True
    )

    primary_muscles: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    secondary_muscles: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    difficulty: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    force_type: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    mechanic: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    equipment: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    goals: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    tags: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list
    )

    variation_group: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    # Additional exercise data
    met: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    is_unilateral: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )

    is_bodyweight: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )

    # Original image paths from RepDB
    images: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
