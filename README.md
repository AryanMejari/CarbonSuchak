# CarbonSuchak (CarbonSūchak)

Digital carbon footprint tracking prototype with an Expo React Native frontend and a minimal FastAPI backend.

This repository is currently in prototype phase and is designed to help the team align on product direction, UI/UX flow, and first-step backend architecture.

## Project Goals

1. Visualize personal digital carbon emissions in a mobile-first experience.
2. Demonstrate key user journeys: onboarding, login, dashboard, activity, forecast, rewards, and insights.
3. Provide a minimal backend baseline for authentication and API contract experimentation.
4. Keep early-stage development simple, local, and easy for collaborators to run.

## Current Architecture

1. Frontend: Expo + React Native + Expo Router.
2. Backend: FastAPI (mock auth only, static file-based users).
3. Storage: No production database in use for auth flow; static users are stored in files.

## What Is Implemented So Far

### Frontend

1. High-fidelity prototype UI with eco-tech design language.
2. Custom bottom navigation and animated transitions.
3. 10 conceptual product modules represented in interactive screens.
4. Mock login gateway (email/password + social buttons) to enter the app flow.
5. Demo credential picker to speed up testing.

Key files:

1. [app/(tabs)/index.tsx](<app/(tabs)/index.tsx>)
2. [app/(tabs)/\_layout.tsx](<app/(tabs)/_layout.tsx>)
3. [constants/mock-users.ts](constants/mock-users.ts)

### Backend (Mock Auth V1)

1. FastAPI app bootstrap with CORS and health endpoint.
2. Auth routes:
   1. POST /api/v1/auth/login
   2. POST /api/v1/auth/social-login
   3. GET /api/v1/auth/demo-users
3. Static user data source in Python file.
4. In-memory mock token generation (no persistent sessions).

Key files:

1. [backend/app/main.py](backend/app/main.py)
2. [backend/app/api/router.py](backend/app/api/router.py)
3. [backend/app/api/routes/auth.py](backend/app/api/routes/auth.py)
4. [backend/app/services/mock_auth.py](backend/app/services/mock_auth.py)
5. [backend/app/data/static_users.py](backend/app/data/static_users.py)
6. [backend/app/schemas/auth.py](backend/app/schemas/auth.py)

## Demo Users (Static)

Use these credentials for prototype login:

1. aryan@carbonsuchak.dev / aryan123
2. mira@carbonsuchak.dev / mira123
3. rohan@carbonsuchak.dev / rohan123
4. aanya@carbonsuchak.dev / aanya123

## How To Run Locally

### Prerequisites

1. Node.js 18+
2. npm
3. Python 3.11+ (for backend)

### Frontend

1. Install dependencies:

```bash
npm install
```

2. Start Expo:

```bash
npm run start
```

If Expo Go has connection issues, use:

```bash
npm run start:tunnel:clear
```

### Backend

1. Go to backend folder:

```bash
cd backend
```

2. Install backend dependencies (first time):

```bash
pip install fastapi uvicorn pydantic
```

3. Run API server:

```bash
uvicorn app.main:app --reload --port 8000
```

4. Check endpoints:
   1. http://127.0.0.1:8000/health
   2. http://127.0.0.1:8000/api/v1/auth/demo-users

## How Current Login Works

1. Frontend checks static users from [constants/mock-users.ts](constants/mock-users.ts).
2. Backend exposes matching static users from [backend/app/data/static_users.py](backend/app/data/static_users.py).
3. Social login buttons are intentionally simulated and return a mock success response.
4. No real OAuth, no JWT persistence, no database writes.

This was intentional to keep phase-1 demo fast and understandable.

## Known Limitations

1. Auth is mock-only (not secure, not production ready).
2. No user registration flow.
3. No persistent backend storage for product data.
4. No real carbon calculation pipeline yet.
5. No CI/CD pipeline configured yet.

## Recommended Next Steps

### Backend

1. Add proper project scaffolding for production services (config, dependency injection, service modules).
2. Replace mock auth with secure auth (hashed passwords, access/refresh tokens, role checks).
3. Introduce database migrations and schema versioning.
4. Add telemetry ingestion endpoints and emission calculation service stubs.

### Frontend

1. Move large prototype screen logic into reusable components.
2. Add API client and environment configuration.
3. Wire login screen to backend endpoints.
4. Add state management (Zustand/Redux) for session and dashboard data.

### Team Process

1. Add branch strategy (main + feature branches).
2. Add pull request template and code review checklist.
3. Add lint/test checks in CI.
4. Keep README updated per milestone.

## Upload To GitHub (Team Sharing)

This repo currently has no remote configured.

Use these commands after creating an empty GitHub repository:

```bash
git init
git add .
git commit -m "Initial CarbonSuchak prototype with mock auth"
git branch -M main
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

If git is already initialized, run from this repo root:

```bash
git add .
git commit -m "Project handoff: frontend prototype + backend mock auth"
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## Ownership Notes For Team

1. Product and UX baseline is implemented and demo-ready.
2. Backend currently serves as a starter contract layer.
3. Phase-2 should focus on real data pipelines and secure auth.
4. Keep static mock credentials only for development/testing, never for production.
