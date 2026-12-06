# 💪 FitAI
### Personal Fitness & Nutrition Assistant

A mobile fitness application designed to help users explore exercises, manage their workouts, and track their nutrition and fitness journey.

**FitAI** combines a Python-based REST API backend with a cross-platform mobile application built using React Native and Expo.

<p align="center">

  ![Python](https://img.shields.io/badge/Python-Backend-3776AB?logo=python&logoColor=white)
  ![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)
  ![React Native](https://img.shields.io/badge/React_Native-Mobile-61DAFB?logo=react&logoColor=black)
  ![Expo](https://img.shields.io/badge/Expo-Framework-000020?logo=expo&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript&logoColor=white)

</p>

> **Development status:** Actively under development.

---

## 📌 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Documentation](#-api-documentation)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [Exercise Dataset Attribution](#-exercise-dataset-attribution)
- [Author](#-author)

---

## 🎯 About

FitAI is a personal fitness and nutrition application focused on making workout and exercise management more accessible.

The project is developed as a full-stack application, combining:

- A RESTful backend API.
- A PostgreSQL relational database.
- A React Native mobile application.
- Secure user authentication.
- An exercise database with images and detailed instructions.

The project also serves as a practical exploration of backend engineering, mobile development, database management, and cybersecurity.

## ✨ Features

### 🔐 Authentication & Security

- User registration and login.
- Password hashing using Argon2id.
- JWT-based authentication.
- Protected API endpoints.
- User-specific data access.

### 👤 User Profiles

- User profile creation.
- Profile information retrieval.
- Profile updates.
- Authenticated profile endpoints.

### 🏋️ Exercise Library

- Exercise catalog containing imported exercise data.
- Search exercises by name.
- Filter by muscle group.
- Filter by difficulty.
- Filter by equipment.
- Exercise images.
- Detailed exercise descriptions.
- Step-by-step instructions and tips.
- Primary and secondary muscle information.
- Exercise pagination.

### 📱 Mobile Application

- Built with React Native and Expo.
- TypeScript.
- Exercise browsing interface.
- Search and filtering functionality.
- Exercise image cards.
- Detailed exercise screens.
- Navigation using Expo Router.

### 🥗 Nutrition API

- Create nutrition entries.
- Retrieve nutrition records.
- Delete nutrition entries.
- Store calories and macronutrients.
- Associate nutrition entries with authenticated users.

---

## 🛠️ Technology Stack

| Category | Technology |
|---|---|
| Backend Language | Python |
| Backend Framework | FastAPI |
| API Server | Uvicorn |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Password Hashing | Argon2id |
| Mobile Framework | React Native |
| Mobile Development | Expo |
| Mobile Language | TypeScript |
| Navigation | Expo Router |
| Version Control | Git & GitHub |

---

## 🏗️ Architecture

FitAI follows a client-server architecture.

The mobile application communicates with the backend through REST API endpoints. The backend handles authentication, business logic, and database operations.

```mermaid
flowchart TD
    A["FitAI Mobile Application<br/>React Native + Expo"] 
    B["FastAPI Backend<br/>REST API"]
    C["Authentication<br/>JWT + Argon2id"]
    D["User Profiles"]
    E["Exercise Library"]
    F["Nutrition API"]
    G[("PostgreSQL Database")]
    H["Exercise Images"]

    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    C --> G
    D --> G
    E --> G
    F --> G
    E --> H
```

## 📁 Project Structure

```text
FitAI/
│
├── backend/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── dependencies.py
│   │   │   ├── routes.py
│   │   │   ├── schemas.py
│   │   │   └── security.py
│   │   │
│   │   ├── users/
│   │   ├── profiles/
│   │   ├── workouts/
│   │   ├── nutrition/
│   │   ├── database/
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
│   └── README.md
│
├── README.md
└── requirements.txt
```

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Python
- PostgreSQL
- Node.js
- npm
- Git
- Expo Go or a compatible mobile development environment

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

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database and local environment variables in a `.env` file.

**Never commit your `.env` file or database credentials to GitHub.**

Start the backend server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Mobile Application Setup

Open a new terminal from the project root:

```bash
cd FitAIMobile
```

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npx expo start -c
```

Make sure the mobile application API configuration points to the correct backend address.

When testing on a physical device, use your computer's local network IP address instead of `localhost`. Both devices should be connected to the same network.

---

## 📚 API Documentation

When the backend is running, the interactive API documentation is available at:

| Resource | URL |
|---|---|
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| Health Check | http://localhost:8000/health |

### Main API Modules

| Module | Purpose |
|---|---|
| Authentication | Registration, login and token authentication |
| Users | Current authenticated user |
| Profiles | User profile management |
| Exercises | Exercise catalog, search and filtering |
| Nutrition | Nutrition entry management |

---

## 🔒 Security

Security is an important part of FitAI's development.

Current security implementations include:

- Argon2id password hashing.
- JWT-based authentication.
- Protected endpoints.
- User-specific data access.
- Environment-based configuration for sensitive settings.
- Separation of mobile and backend responsibilities.

The project aims to follow secure software development practices throughout its development.

---

## 🗺️ Roadmap

The following improvements are planned for future development:

- [ ] Personalized workout plans.
- [ ] Workout history and progress tracking.
- [ ] Mobile nutrition tracking interface.
- [ ] Daily calorie and macronutrient tracking.
- [ ] Water intake tracking.
- [ ] Weight and body measurement tracking.
- [ ] AI-powered food recognition.
- [ ] Improved mobile interface and user experience.
- [ ] Additional automated tests.
- [ ] Further security improvements.

---

## 📖 Exercise Dataset Attribution

The exercise catalog uses data from **RepDB**.

- Dataset: [RepDB Exercise Dataset](https://github.com/RepDB/exercise-dataset)
- Website: [repdb.co](https://repdb.co)

Exercise data and media are used under the applicable RepDB license terms.

---

## 👨‍💻 Author

**Slavov23**

- GitHub: [@Slavov23](https://github.com/Slavov23)
- Project Repository: [FitAI](https://github.com/Slavov23/FitAI)

---

<p align="center">

  **FitAI — Building a smarter approach to fitness.** 💪

</p>
