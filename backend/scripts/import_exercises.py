
import json
from urllib.request import Request, urlopen

from app.database.connection import SessionLocal
from app.workouts.models import Exercise


DATASET_URL = "https://exercise-dataset.com/exercises.json"

SOURCE = "repdb"

SOURCE_LICENSE = "RepDB Free Tier License v1.0"


def download_dataset():

    print("Downloading RepDB exercise dataset...")

    request = Request(
        DATASET_URL,
        headers={
            "User-Agent": "FitAI-ExerciseImporter/1.0"
        }
    )

    with urlopen(request, timeout=60) as response:
        dataset = json.loads(response.read().decode("utf-8"))

    exercises = dataset.get("exercises")

    if not isinstance(exercises, list):
        raise ValueError("Invalid RepDB dataset format")

    if dataset.get("count") != len(exercises):
        raise ValueError("Dataset count does not match exercise records")

    print(f"Downloaded {len(exercises)} exercises.")

    return exercises


def normalize_equipment(value):

    if not value:
        return []

    if isinstance(value, str):
        return [value]

    if isinstance(value, list):
        return value

    return []


def transform_exercise(item):

    required_fields = [
        "id",
        "name_en",
        "description_en",
        "instructions_en",
        "category",
        "difficulty",
        "body_part"
    ]

    for field in required_fields:
        if not item.get(field):
            raise ValueError(
                f"Missing required field: {field}"
            )

    return {
        "source": SOURCE,
        "source_exercise_id": item["id"],
        "source_license": SOURCE_LICENSE,

        "name": item["name_en"],
        "description": item["description_en"],

        "instructions": item["instructions_en"],
        "tips": item.get("tips_en") or [],

        "category": item["category"],
        "body_part": item["body_part"],
        "difficulty": item["difficulty"],

        "force_type": item.get("force_type"),
        "mechanic": item.get("mechanic"),

        "equipment": normalize_equipment(
            item.get("equipment")
        ),

        "primary_muscles": item.get("primary_muscles") or [],
        "secondary_muscles": item.get("secondary_muscles") or [],

        "goals": item.get("goals") or [],
        "tags": item.get("tags") or [],

        "variation_group": item.get("variation_group"),

        "met": item.get("met"),

        "is_unilateral": item.get("is_unilateral", False),
        "is_bodyweight": item.get("is_bodyweight", False),

        "images": item.get("images") or {},

        "is_active": True
    }


def import_exercises():

    exercises = download_dataset()

    db = SessionLocal()

    inserted = 0
    updated = 0
    skipped = 0

    try:

        existing_exercises = {
            exercise.source_exercise_id: exercise
            for exercise in db.query(Exercise).filter(
                Exercise.source == SOURCE
            ).all()
        }

        for item in exercises:

            try:
                exercise_data = transform_exercise(item)

            except (ValueError, TypeError) as error:
                print(
                    f"Skipping {item.get('id', 'unknown')}: {error}"
                )
                skipped += 1
                continue

            source_id = exercise_data["source_exercise_id"]

            existing = existing_exercises.get(source_id)

            if existing:

                for field, value in exercise_data.items():
                    setattr(existing, field, value)

                updated += 1

            else:

                new_exercise = Exercise(**exercise_data)

                db.add(new_exercise)

                inserted += 1

        db.commit()

        print("\nIMPORT COMPLETED!")
        print("-------------------------")
        print(f"Inserted: {inserted}")
        print(f"Updated:  {updated}")
        print(f"Skipped:  {skipped}")
        print(f"Total processed: {len(exercises)}")

    except Exception:

        db.rollback()

        print("Import failed. Database transaction rolled back.")

        raise

    finally:

        db.close()


if __name__ == "__main__":
    import_exercises()
