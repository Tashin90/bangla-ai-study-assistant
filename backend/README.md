# Bangla AI Study Assistant — Backend

FastAPI backend for a Bangla study assistant. It ships with a built-in
knowledge base (no external LLM key required) covering Mathematics,
Physics, Chemistry, Biology, Bangla, English and ICT, and an
LLM-pluggable tutor engine interface for a future provider.

## Run locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Interactive docs (development only): http://localhost:8000/docs

## Test

```bash
pip install -r requirements-dev.txt
ruff check .
pytest
```

## Docker

```bash
docker build -t bangla-study-backend .
docker run -p 8000:8000 -e ENVIRONMENT=production bangla-study-backend
```

The image runs as a non-root user and includes a `/healthz` healthcheck.
`PORT` is honoured for hosts that inject it.

## Configuration (environment variables)

| Variable | Default | Purpose |
|---|---|---|
| `ENVIRONMENT` | `development` | `production` disables `/docs`, `/redoc`, OpenAPI and adds HSTS |
| `APP_VERSION` | `1.0.0` | Reported by health endpoints |
| `CORS_ORIGINS` | localhost dev origins | Comma-separated allowed frontend origins |
| `STUDY_API_KEY` | unset | When set, POST endpoints require `X-API-Key` header |
| `RATE_LIMIT_PER_MINUTE` | `60` | Per-IP limit on `/api/*` |
| `LLM_PROVIDER` | `knowledge-base` | Tutor engine provider (KB fallback always available) |
| `LLM_MODEL` | `kb-tutor-v1` | Reported model name |
| `LLM_API_KEY` | unset | Key for a future external provider |
| `PORT` | `8000` | Listen port (Docker CMD) |

See `.env.example`.

## API

| Method & path | Description |
|---|---|
| `GET /healthz` | `{status, version, environment, uptime_seconds, subjects, topics, questions}` |
| `GET /api/health` | Health plus `engine`, `model`, `llm_provider`, `flashcards` |
| `GET /api/subjects` | Subjects with topic/question counts |
| `GET /api/subjects/{id}/topics` | Subject plus full topics (explanations, formulas, examples, mistakes) |
| `POST /api/tutor/chat` | `{message, subject_id?}` → reply in Bangla/Banglish/English with detected language, subject, topic, intent, suggestions |
| `POST /api/quiz/generate` | `{subject_id, topic_id?, difficulty?, count}` → MCQ questions |
| `POST /api/math/solve` | `{problem, type?}` → step-by-step Bangla solution |
| `GET /api/formulas?subject_id=` | Formula sheet derived from topics |
| `GET /api/flashcards?subject_id=` | Flashcards |
| `POST /api/routine` | `{class_level, exam_date, weak_subjects, hours_per_day}` → day-by-day plan |

Math solver auto-detects: linear (`2x+5=15`), quadratic (`x^2-5x+6=0`),
percentage (`500 er 20% koto`), ratio (`3:5 onupate 80`), average
(`10, 20, 30 er gor`), interest, geometry and trigonometry (`sin 30`).
Bangla digits are accepted.

## Layout

```
app/
  main.py        FastAPI app factory + endpoints
  config.py      Environment-based settings
  content.py     Subjects & topics knowledge base
  quiz_data.py   MCQ bank + flashcards
  tutor.py       Language/intent/topic detection, KB tutor engine
  math_solver.py Step-by-step math solver
  planner.py     Study-routine planner
  security.py    Headers, request IDs, rate limit, API key, logging
  models.py      Strict request validation
tests/           API contract, tutor and math tests
```

## Security notes

- Security headers on every response, `Cache-Control: no-store`,
  `X-Request-ID` propagation/generation, structured JSON request logs
  (no request bodies logged).
- Rate limit 60/min/IP on `/api/*` (health checks exempt), optional
  `X-API-Key` on POST endpoints, strict request validation
  (unknown fields rejected), CORS restricted to configured origins.
