
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ExerciseResponse(BaseModel):

    id: UUID

    source: str
    source_exercise_id: str

    name: str
    description: str

    instructions: list[str]
    tips: list[str]

    category: str
    body_part: str
    difficulty: str

    force_type: str | None
    mechanic: str | None

    equipment: list[str]

    primary_muscles: list[str]
    secondary_muscles: list[str]

    goals: list[str]
    tags: list[str]

    variation_group: str | None

    met: float | None

    is_unilateral: bool
    is_bodyweight: bool

    images: dict | None

    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Create workout
class WorkoutCreate(BaseModel):

    name: str = Field(
        default="Workout",
        min_length=1,
        max_length=120
    )


# Workout response
class WorkoutResponse(BaseModel):

    id: UUID
    user_id: UUID
    name: str
    status: str
    started_at: datetime
    completed_at: datetime | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Add exercise to workout
class WorkoutExerciseCreate(BaseModel):

    exercise_id: UUID

    position: int = Field(
        default=0,
        ge=0
    )


class WorkoutExerciseResponse(BaseModel):

    id: UUID
    workout_id: UUID
    exercise_id: UUID
    position: int

    model_config = ConfigDict(from_attributes=True)


# Add workout set
class WorkoutSetCreate(BaseModel):

    set_number: int = Field(ge=1)

    reps: int | None = Field(default=None, ge=1)

    weight_kg: float | None = Field(default=None, ge=0)

    rest_seconds: int | None = Field(default=None, ge=0)


class WorkoutSetResponse(BaseModel):

    id: UUID
    workout_exercise_id: UUID
    set_number: int
    reps: int | None
    weight_kg: float | None
    rest_seconds: int | None
    is_completed: bool
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)

    
class WorkoutExerciseDetailResponse(WorkoutExerciseResponse):
    exercise: ExerciseResponse
    sets: list[WorkoutSetResponse]


class WorkoutDetailResponse(WorkoutResponse):
    exercises: list[WorkoutExerciseDetailResponse]
