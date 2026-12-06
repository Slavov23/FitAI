
from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)


FitnessGoal = Literal[
    "weight_loss",
    "muscle_gain",
    "maintenance",
    "general_fitness"
]

TrainingLocation = Literal[
    "home",
    "gym",
    "both"
]


class ProfileCreate(BaseModel):

    height_cm: int | None = Field(
        default=None,
        ge=100,
        le=250
    )

    current_weight_kg: float | None = Field(
        default=None,
        gt=0,
        le=400
    )

    birth_date: date | None = None

    fitness_goal: FitnessGoal | None = None

    training_location: TrainingLocation | None = None

    available_equipment: list[str] | None = None

    @field_validator("birth_date")
    @classmethod
    def validate_birth_date(cls, value):
        if value is not None and value >= date.today():
            raise ValueError("Birth date must be in the past")
        return value


class ProfileUpdate(ProfileCreate):
    pass


class ProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    height_cm: int | None
    current_weight_kg: float | None
    birth_date: date | None
    fitness_goal: str | None
    training_location: str | None
    available_equipment: list[str] | None

    model_config = ConfigDict(from_attributes=True)
