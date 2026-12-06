
from uuid import UUID


from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.workouts.models import Exercise
from app.workouts.schemas import ExerciseResponse
import re
from sqlalchemy import func


router = APIRouter(
    prefix="/exercises",
    tags=["Exercises"]
)


@router.get(
    "/",
    response_model=list[ExerciseResponse]
)
def get_exercises(
    body_part: str | None = None,
    difficulty: str | None = None,
    category: str | None = None,
    equipment: str | None = None,
    search: str | None = None,
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db)
):

    query = db.query(Exercise).filter(
        Exercise.is_active.is_(True)
    )

    if body_part:
        query = query.filter(
            Exercise.body_part == body_part.lower()
        )

    if difficulty:
        query = query.filter(
            Exercise.difficulty == difficulty.lower()
        )

    if category:
        query = query.filter(
            Exercise.category == category.lower()
        )

    if equipment:
        query = query.filter(
            Exercise.equipment.contains([equipment.lower()])
        )

    if search:
    normalized_search = re.sub(
        r"[^a-z0-9]+",
        "",
        search.lower()
    )

    normalized_name = func.regexp_replace(
        func.lower(Exercise.name),
        r"[^a-z0-9]+",
        "",
        "g"
    )

    if normalized_search:
        query = query.filter(
            normalized_name.contains(normalized_search)
        )
    return (
        query
        .order_by(Exercise.name)
        .offset(offset)
        .limit(limit)
        .all()
    )


@router.get(
    "/{exercise_id}",
    response_model=ExerciseResponse
)
def get_exercise(
    exercise_id: UUID,
    db: Session = Depends(get_db)
):

    exercise = db.query(Exercise).filter(
        Exercise.id == exercise_id,
        Exercise.is_active.is_(True)
    ).first()

    if exercise is None:
        raise HTTPException(
            status_code=404,
            detail="Exercise not found"
        )

    return exercise
