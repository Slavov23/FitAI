
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, ConfigDict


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
