# FitAI 💪

**Personal Fitness & Nutrition Assistant**

FitAI is an iOS-first fitness application designed to help users manage their workouts, explore exercises, and track their fitness activity.

The project combines a React Native mobile application with a Python backend, focusing on usability, security, and personalized fitness tracking.

> **Status:** Active Development — MVP in Progress

## ✨ Features

### Implemented

- User authentication and registration
- JWT-based authentication
- Secure password hashing with Argon2id
- Exercise library with 700+ exercise records
- Exercise search and filtering
- Exercise details and instructions
- Workout Mode:
  - Start and finish workouts
  - Add and remove exercises
  - Track sets, repetitions, and weights
  - Mark completed sets
- Activity calendar and workout history (under testing)

### Planned

- AI Food Scanner using meal photos
- Calorie and macronutrient estimation
- Nutrition diary
- Workout streak tracking
- Progress charts and statistics
- Further security and usability improvements

## 🛠️ Technology Stack

### Backend
- Python
- FastAPI
- PostgreSQL
- SQLAlchemy
- Alembic
- Uvicorn
- JWT
- Argon2id

### Mobile
- React Native
- Expo
- Expo Router
- TypeScript

## 📁 Project Structure

```text
FitAI/
├── backend/
│   ├── app/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── workouts/
│   │   └── database/
│   ├── migrations/
│   └── requirements.txt
│
├── FitAIMobile/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── constants/
│   │   └── services/
│   ├── assets/
│   ├── package.json
│   └── app.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Python
- PostgreSQL
- Node.js and npm
- Expo Go or an iOS development environment

### 1. Clone the repository

```bash
git clone https