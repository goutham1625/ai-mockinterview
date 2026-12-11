# AI Mock Interview Platform

A production-oriented full-stack mock interview app built with React, Tailwind CSS, Node.js, Express, PostgreSQL, JWT, Chart.js, and the OpenAI API.

## Features

- Secure register/login with JWT and bcrypt
- Interview categories: HR, Technical, Behavioral, Data Science, Machine Learning, Software Engineering
- Difficulty levels: Beginner, Intermediate, Advanced
- OpenAI-generated questions and structured answer evaluation
- Scoring across clarity, technical depth, relevance, communication, and confidence
- AI feedback with strengths, weaknesses, suggestions, recommendations, and follow-up questions
- Dashboard analytics with Chart.js
- Interview history and detailed reports
- Resume upload for resume-based question generation
- Voice answers via Web Speech API
- Interview timer and PDF report export
- Leaderboard ranking
- Role-based admin panel
- Dark mode and responsive UI

## Project Structure

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
frontend/
  src/
    components/
    contexts/
    hooks/
    pages/
    services/
    utils/
```

## Local Setup

1. Install dependencies:

```bash
npm install
npm run install:all
```

2. Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Update `backend/.env` with your PostgreSQL connection string:

```env
DATABASE_URL=postgresql://ai_mock_app:your-password@localhost:5432/ai_mock_interview
DATABASE_SSL=false
JWT_SECRET=use-a-long-random-production-secret
OPENAI_API_KEY=sk-your-key
CLIENT_URL=http://localhost:5173
```

4. Start PostgreSQL locally or use a managed PostgreSQL provider. For a local database, create an app role and database with `CREATE ROLE ai_mock_app LOGIN PASSWORD 'your-password';` and `CREATE DATABASE ai_mock_interview OWNER ai_mock_app;`. The API applies its idempotent initial schema on startup.

5. Seed an admin user:

```bash
npm run seed:admin --prefix backend
```

6. Run the app:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`  
API Docs: `http://localhost:5000/api/docs`

## Deployment

### Backend on Render or Railway

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `NODE_ENV=production`
  - `PORT`
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://your-vercel-app.vercel.app`
  - `OPENAI_API_KEY`
  - `OPENAI_MODEL=gpt-4o-mini`
  - `FEEDBACK_TIMEOUT_MS=1900`

### Frontend on Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  - `VITE_API_URL=https://your-backend.onrender.com/api`

## Production Notes

- Use a long random `JWT_SECRET`.
- Use a managed PostgreSQL service with SSL and network access locked down where possible.
- Store API keys only in platform environment variables.
- Put the backend behind HTTPS and configure `CLIENT_URL` exactly.
- OpenAI latency depends on model/provider conditions; the API records answer feedback latency as `latencyMs`.
- Add persistent object storage if you later want to retain uploaded resume files. This implementation stores extracted resume text only.

## API

See [API.md](./API.md) or visit `/api/docs` after starting the backend.
