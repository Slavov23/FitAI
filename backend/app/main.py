
from fastapi import FastAPI
from app.auth.routes import router as auth_router


app = FastAPI(
    title="FitAI API",
    description="Personal Fitness and Nutrition Assistant",
    version="0.2.0"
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


app.include_router(
    auth_router,
    prefix="/api/v1"
)
