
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
    ForeignKey,
    Integer,
    Uuid,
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


class Workout(Base):

    __tablename__ = "workouts"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False,
        default="Workout"
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="in_progress"
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class WorkoutExercise(Base):

    __tablename__ = "workout_exercises"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4
    )

    workout_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("workouts.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    exercise_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("exercises.id", ondelete="RESTRICT"),
        nullable=False,
        index=True
    )

    position: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0
    )


class WorkoutSet(Base):

    __tablename__ = "workout_sets"

    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4
    )

    workout_exercise_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("workout_exercises.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    set_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    reps: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    weight_kg: Mapped[float | None] = mapped_column(
        Float,
        nullable=True
    )

    rest_seconds: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    is_completed: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )
