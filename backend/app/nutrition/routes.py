
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.auth.dependencies import get_current_user
from app.users.models import User
from app.nutrition.models import NutritionEntry
from app.nutrition.schemas import (
    NutritionEntryCreate,
    NutritionEntryResponse
)


router = APIRouter(
    prefix="/nutrition",
    tags=["Nutrition"]
)


# POST - Add food entry
@router.post(
    "/",
    response_model=NutritionEntryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_nutrition_entry(
    entry_data: NutritionEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    new_entry = NutritionEntry(
        user_id=current_user.id,
        **entry_data.model_dump()
    )

    db.add(new_entry)
    db.commit()
    db.refresh(new_entry)

    return new_entry


# GET - View all food entries
@router.get(
    "/",
    response_model=list[NutritionEntryResponse]
)
def get_nutrition_entries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    entries = db.query(NutritionEntry).filter(
        NutritionEntry.user_id == current_user.id
    ).order_by(
        NutritionEntry.consumed_at.desc()
    ).all()

    return entries


# DELETE - Delete food entry
@router.delete(
    "/{entry_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_nutrition_entry(
    entry_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    entry = db.query(NutritionEntry).filter(
        NutritionEntry.id == entry_id,
        NutritionEntry.user_id == current_user.id
    ).first()

    if entry is None:
        raise HTTPException(
            status_code=404,
            detail="Nutrition entry not found"
        )

    db.delete(entry)
    db.commit()

    return None
