# FitAI – Personal Fitness & Nutrition Assistant

<p align="center">
  A fitness and nutrition application designed to help users manage workouts, explore exercises, and track their fitness journey.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-Backend-blue?logo=python" />
  <img src="https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql" />
  <img src="https://img.shields.io/badge/React%20Native-Mobile-61DAFB?logo=react" />
  <img src="https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript" />
</p>

**Project Status:** Active Development

---

## About the Project

FitAI is a personal fitness and nutrition application built with the goal of combining workout management, exercise discovery, nutrition tracking, and fitness progress monitoring in one platform.

The project follows a client-server architecture consisting of a Python-based backend and a React Native mobile application.

The main focus is to develop a functional application while applying practical software engineering, database management, API development, and cybersecurity principles.

## Features

### Backend

- User registration and authentication
- Secure password hashing using Argon2id
- JWT-based authentication
- Protected user endpoints
- User profile management
- RESTful API built with FastAPI
- PostgreSQL database integration
- SQLAlchemy ORM
- Database migrations using Alembic
- Exercise catalog with detailed information
- Exercise search and filtering
- Exercise image serving
- Nutrition entries API
- Interactive API documentation

### Mobile Application

- Built with Expo and React Native
- TypeScript
- Exercise catalog
- Exercise search
- Filtering by muscle group, difficulty, and equipment
- Exercise images
- Detailed exercise information
- Exercise instructions and tips
- Navigation between exercise list and detail screens

## Technology Stack

| Area | Technologies |
|---|---|
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, Argon2id |
| Mobile | React Native, Expo |
| Programming Language | TypeScript |
| API Architecture | REST |
| Version Control | Git, GitHub |

## Architecture

FitAI uses a client-server architecture.

```text
             FitAI Mobile Application
                  React Native
                      |
                      | REST API
                      |
                 FastAPI Backend
                      |
          +-----------+-----------+
          |           |           |
        Auth        Profiles    Workouts
          |           |           |
          +-----------+-----------+
                      |
                  PostgreSQL
                      |
                   Nutrition
```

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

### Prerequisites

Make sure you have installed:

- Python 3.11 or newer
- PostgreSQL
- Node.js and npm
- Expo Go or an Android/iOS development environment
- Git

### 1. Clone the Repository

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

Configure your PostgreSQL database and local environment variables in a `.env` file.

Do not upload your `.env` file to GitHub.

Start the backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. API Documentation

Once the backend is running, access:

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **Health Check:** http://localhost:8000/health

### 4. Mobile Application Setup

Open a new terminal from