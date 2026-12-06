
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class NutritionEntryCreate(BaseModel):
    food_name: str = Field(min_length=1, max_length=150)
    quantity_g: float | None = Field(default=None, gt=0)
    calories: float = Field(ge=0)
    protein: float = Field(default=0, ge=0)
    carbohydrates: float = Field(default=0, ge=0)
    fat: float = Field(default=0, ge=0)
    meal_type: str | None = Field(default=None, max_length=30)


class NutritionEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    food_name: str
    quantity_g: float | None
    calories: float
    protein: float
    carbohydrates: float
    fat: float
    meal_type: str | None
    consumed_at: datetime
