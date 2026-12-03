from fastapi import FastAPI

app = FastAPI(
    title="FitAI API",
    description="Personal Fitness and Nutrition Assistant",
    version="0.1.0",
)

@app.get("/")
def home():
    return {"application": "FitAI",
    "message": "Welcome to FitAI API",
    "status": "running"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
