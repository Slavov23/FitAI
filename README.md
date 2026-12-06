# FitAI – Personal Fitness & Nutrition Assistant

FitAI is a personal fitness and nutrition application designed to help users manage their workouts, explore exercises, track nutrition, and monitor their fitness progress.

The project consists of a **FastAPI backend** and an **Expo / React Native mobile application**.

> **Project status:** Actively under development.

## Features

### Backend
- User registration and authentication
- Secure password hashing using Argon2id
- JWT-based authentication
- User profile management
- REST API built with FastAPI
- PostgreSQL database integration
- Database migrations using Alembic
- Exercise catalog with detailed information
- Exercise search and filtering
- Nutrition entries API
- Static exercise image serving
- Interactive API documentation

### Mobile Application
- Built with Expo and React Native
- TypeScript
- Exercise catalog
- Exercise search
- Filters for muscle groups, difficulty and equipment
- Exercise images and detailed exercise information
- Exercise instructions and tips
- Navigation between exercise list and detail screens

## Technology Stack

| Component | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, Argon2id |
| Mobile | React Native, Expo |
| Language | TypeScript |
| API Communication | REST |

## Project Structure

```text
FitAI/
│
├── backend/
│   ├── app/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── profiles/
│   │   ├── workouts/
│   │   ├── nutrition/
│   │   └── main.py
│   │
│   ├── images/
│   ├── migrations/
│   ├── scripts/
│   └── requirements.txt
│
├── FitAIMobile/
│   ├── assets/
│   ├── src/
│   │   ├── app/
│   │   └── services/
│   ├── package.json
│   └── app.json
│
├── README.md
└── requirements.txt
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Slavov23/FitAI.git
cd FitAI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your local environment variables and PostgreSQL database before starting the backend.

Start the development server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. API Documentation

Once the backend is running, access:

- API Documentation: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/health`

### 4. Mobile Application Setup

Open a new terminal from the project root:

```bash
cd FitAIMobile
```

Install dependencies:

```bash
npm install
```

Start Expo:

```bash
npx expo start -c
```

Make sure the mobile application API configuration points to the correct backend address. For a physical device, use your computer's local network IP address instead of `localhost`.

## Security

Security is an important part of FitAI's development.

Current backend security features include:

- Argon2id password hashing
- JWT-based authentication
- Protected user endpoints
- Environment-based configuration for sensitive settings

Secrets and credentials should never be committed to the repository.

## Roadmap

Planned improvements include:

- Personalized workout plans
- Workout history and progress tracking
- Nutrition and calorie tracking in the mobile application
- Water intake tracking
- Weight and body progress monitoring
- AI-powered food recognition
- Improved user experience and mobile interface
- Additional security improvements and testing

## Development Status

FitAI is an ongoing learning and development project focused on combining mobile development, backend engineering, database management, and application security.

The goal is to build a functional fitness application while applying practical software engineering and cybersecurity principles.

## Author

**Slavov23**

GitHub: [github.com/Slavov23](https://github.com/Slavov23)

---

*Exercise dataset and media attribution: RepDB. Refer to the original dataset license for applicable usage terms.*
