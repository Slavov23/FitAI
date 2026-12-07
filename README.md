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
git clone https://github.com/Slavov23/FitAI.git
cd FitAI
```

### 2. Backend Setup

```powershell
cd backend

python -m venv venv
.\venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Configure your PostgreSQL database connection and required environment variables.

Run database migrations:

```powershell
alembic upgrade head
```

Start the backend:

```powershell
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API documentation:

`http://localhost:8000/docs`

### 3. Mobile Setup

Open another terminal:

```powershell
cd FitAIMobile

npm install
npx expo start
```

For physical devices, configure the API base URL to use your computer's local network IP address.

Make sure both devices are connected to the same Wi-Fi network.

## 🔐 Security

FitAI incorporates several security measures:

- Argon2id password hashing
- JWT-based authentication
- Protected API endpoints
- Environment-based configuration for sensitive settings

Never commit passwords, database credentials, API keys, or `.env` files to the repository.

## 🏋️ Exercise Dataset

FitAI uses the RepDB Exercise Dataset.

Dataset source: https://exercise-dataset.com/exercises.json

Dataset license: RepDB Free Tier License v1.0.

The dataset is subject to its own licensing terms, independently of the FitAI source code.

## 🗺️ Roadmap

- [x] Backend foundation
- [x] Authentication system
- [x] Exercise database integration
- [x] Exercise browsing and details
- [x] Workout Mode
- [x] Set and repetition tracking
- [ ] Finalize Activity calendar and workout history
- [ ] AI Food Scanner
- [ ] Nutrition tracking
- [ ] Progress tracking and statistics
- [ ] MVP testing and release preparation

## 👨‍💻 Author

Developed by **Slavov23**.

GitHub: https://github.com/Slavov23

## © Copyright

Copyright © 2026 Slavov23. All rights reserved.

The FitAI source code, design, and original project materials are proprietary.

No permission is granted to copy, modify, distribute, sublicense, or use this project or its source code without prior written permission from the copyright holder.

Third-party libraries, frameworks, and datasets remain subject to their respective licenses and terms.
