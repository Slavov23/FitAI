
# FitAi

Personal Fitness & Nutrition Assistant.

## About

FitAi is a fitness and nutrition tracking
application designed to help users manage
their workouts, nutrition, hydration and
fitness progress.

## Technologies

- Python 3.14
- FastAPI
- Uvicorn
- PostgreSQL 18
- SQLAlchemy
- Psycopg
- Alembic
- SwiftUI (planned)

## Current Features

- FastAPI backend
- Health check endpoint
- Interactive API documentation

## Planned Features

- User authentication
- Personal fitness profiles
- Workout tracking
- Nutrition tracking
- Water intake tracking
- Weight and progress tracking
- AI-powered food recognition

## Installation

Clone the repository:

```bash
git clone https://github.com/Slavov23/FitAI.git
```

Install dependencies:

```bash
cd FitAi/backend
python -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install packages:

```bash
python -m pip install -r requirements.txt
```

Run the backend:

```bash
python -m uvicorn app.main:app --reload
```

## Status

Currently under development.


## Exercise Data Attribution

Exercise data by [RepDB](https://repdb.co).

The FitAI exercise catalog uses the RepDB
Free Exercise Dataset under the RepDB Free Tier
License v1.0.

Dataset source:
https://github.com/RepDB/exercise-dataset

