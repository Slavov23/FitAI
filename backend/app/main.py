
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from app.workouts.routes import workout_router

from app.auth.routes import router as auth_router
from app.users.routes import router as users_router
from app.profiles.routes import router as profiles_router
from app.workouts.routes import router as workouts_router
from app.nutrition.routes import router as nutrition_router


app = FastAPI(
    title="FitAI API",
    description="Personal Fitness and Nutrition Assistant",
    version="0.3.0"
)

BASE_DIR = Path(__file__).resolve().parent.parent
IMAGES_DIR = BASE_DIR / "images"

app.mount(
    "/images",
    StaticFiles(directory=str(IMAGES_DIR)),
    name="images"
)


@app.get("/")
def home():
    return {
        "application": "FitAI",
        "message": "Welcome to FitAI API",
        "status": "running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


app.include_router(auth_router, prefix="/api/v1")
app.include_router(users_router, prefix="/api/v1")
app.include_router(profiles_router, prefix="/api/v1")
app.include_router(workouts_router, prefix="/api/v1")
app.include_router(nutrition_router, prefix="/api/v1")
app.include_router(workout_router, prefix="/api/v1")

