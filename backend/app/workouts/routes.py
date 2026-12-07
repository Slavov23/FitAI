
import re
from uuid import UUID
from datetime import datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status
)

from sqlalchemy import func, cast
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.auth.dependencies import get_current_user
from app.users.models import User

from app.workouts.models import (
    Exercise,
    Workout,
    WorkoutExercise,
    WorkoutSet
)

from app.workouts.schemas import (
    ExerciseResponse,
    WorkoutCreate,
    WorkoutResponse,
    WorkoutExerciseCreate,
    WorkoutExerciseResponse,
    WorkoutSetCreate,
    WorkoutSetResponse,
    WorkoutDetailResponse
)


# ==========================================
# ROUTERS
# ==========================================

router = APIRouter(
    prefix="/exercises",
    tags=["Exercises"]
)

workout_router = APIRouter(
    prefix="/workouts",
    tags=["Workouts"]
)


# ==========================================
# EXERCISES
# ==========================================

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
            cast(Exercise.equipment, JSONB).contains(
                [equipment.lower()]
            )
        )

    if search:
        normalized_search = re.sub(
            r"[^a-z0-9]+",
            "",
            search.lower()
        )

        if normalized_search:
            normalized_name = func.regexp_replace(
                func.lower(Exercise.name),
                r"[^a-z0-9]+",
                "",
                "g"
            )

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


# ==========================================
# WORKOUTS
# ==========================================

# 1. Start workout
@workout_router.post(
    "/",
    response_model=WorkoutResponse,
    status_code=status.HTTP_201_CREATED
)
def create_workout(
    workout_data: WorkoutCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout = Workout(
        user_id=current_user.id,
        name=workout_data.name.strip()
    )

    if not workout.name:
        raise HTTPException(
            status_code=422,
            detail="Workout name cannot be empty"
        )

    db.add(workout)
    db.commit()
    db.refresh(workout)

    return workout


# 2. Add exercise to workout
@workout_router.post(
    "/{workout_id}/exercises",
    response_model=WorkoutExerciseResponse,
    status_code=status.HTTP_201_CREATED
)
def add_exercise_to_workout(
    workout_id: UUID,
    exercise_data: WorkoutExerciseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout = db.query(Workout).filter(
        Workout.id == workout_id,
        Workout.user_id == current_user.id
    ).first()

    if workout is None:
        raise HTTPException(
            status_code=404,
            detail="Workout not found"
        )

    if workout.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Workout is not in progress"
        )

    exercise = db.query(Exercise).filter(
        Exercise.id == exercise_data.exercise_id,
        Exercise.is_active.is_(True)
    ).first()

    if exercise is None:
        raise HTTPException(
            status_code=404,
            detail="Exercise not found"
        )

    workout_exercise = WorkoutExercise(
        workout_id=workout.id,
        exercise_id=exercise.id,
        position=exercise_data.position
    )

    db.add(workout_exercise)
    db.commit()
    db.refresh(workout_exercise)

    return workout_exercise

    
# Remove exercise from workout
@workout_router.delete("/{workout_id}/exercises/{workout_exercise_id}")
def remove_exercise_from_workout(
    workout_id: UUID,
    workout_exercise_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    workout = db.query(Workout).filter(
        Workout.id == workout_id,
        Workout.user_id == current_user.id
    ).first()

    if workout is None:
        raise HTTPException(
            status_code=404,
            detail="Workout not found"
        )

    if workout.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Workout is not in progress"
        )

    workout_exercise = db.query(WorkoutExercise).filter(
        WorkoutExercise.id == workout_exercise_id,
        WorkoutExercise.workout_id == workout.id
    ).first()

    if workout_exercise is None:
        raise HTTPException(
            status_code=404,
            detail="Exercise not found in this workout"
        )

    # Delete all sets belonging to this exercise
    db.query(WorkoutSet).filter(
        WorkoutSet.workout_exercise_id == workout_exercise.id
    ).delete(synchronize_session=False)

    # Delete the exercise from the workout
    db.delete(workout_exercise)
    db.flush()

    # Update positions of remaining exercises
    remaining_exercises = (
        db.query(WorkoutExercise)
        .filter(WorkoutExercise.workout_id == workout.id)
        .order_by(WorkoutExercise.position)
        .all()
    )

    for position, exercise in enumerate(remaining_exercises):
        exercise.position = position

    db.commit()

    return {"message": "Exercise removed successfully"}



# 3. Add set to workout exercise
@workout_router.post(
    "/exercises/{workout_exercise_id}/sets",
    response_model=WorkoutSetResponse,
    status_code=status.HTTP_201_CREATED
)
def add_workout_set(
    workout_exercise_id: UUID,
    set_data: WorkoutSetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout_exercise = (
        db.query(WorkoutExercise)
        .join(
            Workout,
            WorkoutExercise.workout_id == Workout.id
        )
        .filter(
            WorkoutExercise.id == workout_exercise_id,
            Workout.user_id == current_user.id
        )
        .first()
    )

    if workout_exercise is None:
        raise HTTPException(
            status_code=404,
            detail="Workout exercise not found"
        )

    workout = db.query(Workout).filter(
        Workout.id == workout_exercise.workout_id
    ).first()

    if workout.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Workout is not in progress"
        )

    workout_set = WorkoutSet(
        workout_exercise_id=workout_exercise.id,
        set_number=set_data.set_number,
        reps=set_data.reps,
        weight_kg=set_data.weight_kg,
        rest_seconds=set_data.rest_seconds
    )

    db.add(workout_set)
    db.commit()
    db.refresh(workout_set)

    return workout_set


# 4. Complete workout set
@workout_router.patch(
    "/sets/{workout_set_id}/complete",
    response_model=WorkoutSetResponse
)
def complete_workout_set(
    workout_set_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout_set = (
        db.query(WorkoutSet)
        .join(
            WorkoutExercise,
            WorkoutSet.workout_exercise_id == WorkoutExercise.id
        )
        .join(
            Workout,
            WorkoutExercise.workout_id == Workout.id
        )
        .filter(
            WorkoutSet.id == workout_set_id,
            Workout.user_id == current_user.id
        )
        .first()
    )

    if workout_set is None:
        raise HTTPException(
            status_code=404,
            detail="Workout set not found"
        )

    workout = (
        db.query(Workout)
        .join(
            WorkoutExercise,
            Workout.id == WorkoutExercise.workout_id
        )
        .filter(
            WorkoutExercise.id == workout_set.workout_exercise_id,
            Workout.user_id == current_user.id
        )
        .first()
    )

    if workout.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Workout is not in progress"
        )

    if workout_set.is_completed:
        raise HTTPException(
            status_code=409,
            detail="Set is already completed"
        )

    workout_set.is_completed = True
    workout_set.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(workout_set)

    return workout_set


# ==========================================
# WORKOUT DETAILS
# ==========================================

def build_workout_details(workout, db):

    workout_exercises = (
        db.query(WorkoutExercise)
        .filter(WorkoutExercise.workout_id == workout.id)
        .order_by(WorkoutExercise.position)
        .all()
    )

    exercises_data = []

    for workout_exercise in workout_exercises:

        exercise = db.query(Exercise).filter(
            Exercise.id == workout_exercise.exercise_id
        ).first()

        sets = (
            db.query(WorkoutSet)
            .filter(
                WorkoutSet.workout_exercise_id == workout_exercise.id
            )
            .order_by(WorkoutSet.set_number)
            .all()
        )

        exercises_data.append({
            "id": workout_exercise.id,
            "workout_id": workout_exercise.workout_id,
            "exercise_id": workout_exercise.exercise_id,
            "position": workout_exercise.position,
            "exercise": exercise,
            "sets": sets
        })

    return {
        "id": workout.id,
        "user_id": workout.user_id,
        "name": workout.name,
        "status": workout.status,
        "started_at": workout.started_at,
        "completed_at": workout.completed_at,
        "created_at": workout.created_at,
        "exercises": exercises_data
    }


# 5. Get active workout
@workout_router.get(
    "/{workout_id:uuid}",
    response_model=WorkoutDetailResponse
)
def get_active_workout(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout = (
        db.query(Workout)
        .filter(
            Workout.user_id == current_user.id,
            Workout.status == "in_progress"
        )
        .order_by(Workout.started_at.desc())
        .first()
    )

    if workout is None:
        raise HTTPException(
            status_code=404,
            detail="No active workout"
        )

    return build_workout_details(workout, db)


# 6. Get workout details
@workout_router.get(
    "/{workout_id}",
    response_model=WorkoutDetailResponse
)
def get_workout_details(
    workout_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout = db.query(Workout).filter(
        Workout.id == workout_id,
        Workout.user_id == current_user.id
    ).first()

    if workout is None:
        raise HTTPException(
            status_code=404,
            detail="Workout not found"
        )

    return build_workout_details(workout, db)


# 7. Complete workout
@workout_router.patch(
    "/{workout_id}/complete",
    response_model=WorkoutResponse
)
def complete_workout(
    workout_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workout = db.query(Workout).filter(
        Workout.id == workout_id,
        Workout.user_id == current_user.id
    ).first()

    if workout is None:
        raise HTTPException(
            status_code=404,
            detail="Workout not found"
        )

    if workout.status != "in_progress":
        raise HTTPException(
            status_code=409,
            detail="Workout is already finished"
        )

    workout.status = "completed"
    workout.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(workout)

    return workout


# 8. Workout history
@workout_router.get(
    "/history",
    response_model=list[WorkoutResponse]
)
def get_workout_history(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    workouts = (
        db.query(Workout)
        .filter(Workout.user_id == current_user.id)
        .order_by(Workout.started_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return workouts
