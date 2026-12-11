# AI Mock Interview Platform API

Base URL: `http://localhost:5000/api`

Persistence uses PostgreSQL. Configure `DATABASE_URL` and `JWT_SECRET` in `backend/.env`; the server creates the initial schema on startup.

Authentication uses `Authorization: Bearer <jwt>`.

## Auth

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | `{ "name": "...", "email": "...", "password": "..." }` | Create user and return JWT |
| POST | `/auth/login` | `{ "email": "...", "password": "..." }` | Login and return JWT |
| GET | `/auth/me` | none | Return current user |

## Interviews

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| POST | `/interviews/resume` | multipart `resume` PDF/TXT | Store resume text for resume-based questions |
| POST | `/interviews` | `{ "category": "Technical", "difficulty": "Intermediate", "count": 5, "useResume": true }` | Start interview |
| GET | `/interviews` | none | List user's interviews |
| GET | `/interviews/:id` | none | Get detailed report data |
| POST | `/interviews/:id/answer` | `{ "questionIndex": 0, "answer": "..." }` | Evaluate answer and return feedback |
| POST | `/interviews/:id/complete` | `{ "durationSeconds": 420 }` | Complete interview and compute score |

## Analytics

| Method | Path | Description |
| --- | --- | --- |
| GET | `/analytics/me` | Dashboard metrics, skill distribution, score trend, category performance, recent history |
| GET | `/leaderboard` | Top users by average score |

## Admin

Admin role required.

| Method | Path | Description |
| --- | --- | --- |
| GET | `/admin/stats` | User, interview, completion, average score, and category metrics |
| GET | `/admin/users` | Recent user list |

Interactive Swagger docs are available at `/api/docs`.
