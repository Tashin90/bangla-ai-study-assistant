# 🇧🇩 Bangla AI Study Assistant

### পড়াশোনা হোক সহজ — an AI tutor for Bangladeshi students (Class 6–12, SSC & HSC)

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-frontend-646CFF?logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![Status](https://img.shields.io/badge/status-deployment--ready%20(not%20live%20yet)-orange)
![License](https://img.shields.io/badge/license-MIT-green)

> **Status:** Deployment-ready, **not deployed yet** — there is no live URL. Run it
> locally with Docker or the dev servers below; when you're ready to publish,
> follow [DEPLOYMENT.md](DEPLOYMENT.md) (free-tier Render Blueprint included).

![Animated demo: ask in Bangla → tutor explanation → MCQ quiz → math steps → study routine](docs/demo.svg)

*15-second animated tour: প্রশ্ন (question) → ব্যাখ্যা (explanation) → MCQ → গণিতের ধাপ (math steps) → রুটিন (routine).*

---

## Overview

Bangla AI Study Assistant is a study companion built for Bangladeshi school and
college students — **Class 6–12, SSC and HSC** — who think and ask questions in
**Bangla, Banglish (Romanized Bangla), or English**. Instead of forcing students
into English-only tools, it accepts questions the way students actually write
them — `নিউটনের সূত্র বুঝাও`, `Newton er law bujhao`, or `Explain Newton's second
law` — and answers with step-by-step Bangla explanations, practice MCQs,
worked math solutions, flashcards, formula sheets, and a weekly study routine.

**Subjects covered:** গণিত (Math) • পদার্থবিজ্ঞান (Physics) • রসায়ন (Chemistry) •
জীববিজ্ঞান (Biology) • বাংলা (Bangla) • English • ICT — aligned to the NCTB
curriculum structure for SSC/HSC.

## UI Preview

Clean recreations of the main screens (full-size SVGs in [`docs/ui/`](docs/ui/)):

| Dashboard | AI Tutor Chat |
|---|---|
| ![Dashboard](docs/ui/dashboard.svg) | ![AI Tutor chat](docs/ui/tutor-chat.svg) |

| MCQ Quiz | Math Step Solver |
|---|---|
| ![MCQ quiz](docs/ui/quiz.svg) | ![Math solver](docs/ui/math-solver.svg) |

| Flashcards | Study Routine Planner |
|---|---|
| ![Flashcards](docs/ui/flashcards.svg) | ![Study routine](docs/ui/routine.svg) |

## Features

### ✦ AI Tutor Chat — টিউটর চ্যাট
Ask questions in Bangla, Banglish, or English and get a structured,
step-by-step explanation in Bangla with formulas and worked examples
(e.g. *F = m × a* with numbers plugged in). Suggested-question chips help
students who don't know where to start, and follow-ups like “আরেকটা উদাহরণ”
(another example) or “MCQ দাও” (give me an MCQ) keep the session moving.

### ? MCQ Quiz — অনুশীলনী
SSC/HSC-pattern multiple-choice quizzes per subject and chapter, with a
progress bar, live score/accuracy, and **instant feedback**: the correct
option is highlighted and a Bangla explanation shows *why* (e.g.
`v = u + at = 0 + 2 × 5 = 10 m/s`), not just the answer key.

### √ Math Step Solver — গণিত সমাধান
Type an equation and see **every working step**, labelled in Bangla —
factorisation (উৎপাদকে বিশ্লেষণ), grouping, solving — ending in a clear final
answer. Supports linear and quadratic equations and arithmetic expressions,
so students learn the method, not just the result.

### ▦ Flashcards — ফ্ল্যাশকার্ড
Subject decks (Physics, Chemistry, Biology, English vocabulary, …) with
flip-to-reveal answer cards, self-grading (আবার পড়ব / মোটামুটি / শিখে ফেলেছি),
and mastery tracking — built for fast revision the night before an exam.

### ƒx Formula Sheet — সূত্রের তালিকা
A searchable, chapter-wise formula reference for Math, Physics, and
Chemistry — symbols, units, and a one-line Bangla note on when to use each
formula.

### ◷ Study Routine Planner — পড়ার রুটিন
Generates a weekly timetable (শনি–শুক্র) from the student's class, exam date,
and weak subjects: weak subjects get extra slots, Friday is reserved for
revision and a model test, and each day has three focused sessions.

### 📚 Subjects & Topics
A browsable catalogue of the seven subjects with chapter/topic lists, so
students can navigate by their textbook instead of guessing keywords.

## How It Works

1. **Ask** — the student writes a question in Bangla, Banglish, or English,
   or picks a subject/topic, quiz, or tool from the dashboard.
2. **Match** — the FastAPI backend normalises the input (including Banglish
   transliteration variants) and matches it against a bundled,
   NCTB-aligned knowledge base of topics, MCQs, formulas, and flashcards.
3. **Explain** — the tutor returns a structured Bangla explanation with
   steps, formulas, and examples; the math solver parses the equation and
   emits each algebraic step; the quiz engine serves questions with
   explanations; the routine planner schedules sessions around weak subjects.
4. **Practise & track** — quiz accuracy, flashcard mastery, study streaks,
   and today's routine are summarised on the dashboard.

> The tutor is a **rule-based knowledge-base engine, not a live LLM** — see
> [Limitations](#limitations). That makes it fast, free to run, predictable,
> and safe for school use, at the cost of open-ended conversation.

## Architecture

![Architecture diagram](docs/architecture.svg)

```text
Student (Bangla / Banglish / English)
        │  HTTPS
        ▼
React + TypeScript (Vite SPA)  ──JSON REST──►  FastAPI backend (/api/*)
  dashboard · tutor · quiz                       tutor engine · quiz engine
  math solver · flashcards                       math solver · study tools
  formula sheet · routine                              │
                                                       ▼
                                          Bundled content / knowledge base
                                          (7 subjects, MCQ bank, formulas)
```

## API Reference

Base URL locally: `http://localhost:8000` · Interactive docs (when running):
`http://localhost:8000/docs`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/healthz` | Liveness/health check (used by Docker & Render) |
| `GET` | `/api/health` | API status and version info |
| `GET` | `/api/subjects` | List all subjects (Math, Physics, Chemistry, Biology, Bangla, English, ICT) |
| `GET` | `/api/subjects/{id}/topics` | Chapters/topics for one subject |
| `POST` | `/api/tutor/chat` | Ask the tutor — `{ "message": "নিউটনের সূত্র বুঝাও", "subject": "physics", "class_level": 10 }` → Bangla explanation with steps/examples |
| `POST` | `/api/quiz/generate` | Generate an MCQ quiz — `{ "subject": "physics", "chapter": "motion", "count": 10 }` → questions, options, answers, explanations |
| `POST` | `/api/math/solve` | Solve step by step — `{ "expression": "x^2 - 5x + 6 = 0" }` → ordered working steps + final answer |
| `GET` | `/api/formulas` | Formula sheet (filter with `?subject=physics`) |
| `GET` | `/api/flashcards` | Flashcard decks/cards (filter with `?subject=biology`) |
| `POST` | `/api/routine` | Build a weekly study routine — `{ "class_level": 10, "exam_date": "2027-04-15", "weak_subjects": ["chemistry", "physics"] }` |

Example:

```bash
curl -X POST http://localhost:8000/api/tutor/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Newton er second law bujhao", "subject": "physics", "class_level": 10}'
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript, Vite, responsive SPA dashboard |
| Backend | Python 3.12, FastAPI, Pydantic, Uvicorn |
| Content | Bundled NCTB-aligned knowledge base (topics, MCQ bank, formulas, flashcards) — no external AI API key required |
| Local run | Docker Compose (API `:8000`, web `:8080`) or native dev servers (API `:8000`, Vite `:5173`) |
| Deployment (later) | Render Blueprint (`render.yaml`): `bangla-study-api` (Python web service) + `bangla-study-web` (static site), free tier |

## Run Locally

### Option A — Docker (recommended)

```bash
docker compose up --build
```

- Web app: <http://localhost:8080>
- API: <http://localhost:8000> · health: <http://localhost:8000/healthz> · docs: <http://localhost:8000/docs>

Stop with `docker compose down`.

### Option B — Dev servers

**Backend** (terminal 1):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend** (terminal 2):

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

The frontend talks to `http://localhost:8000` by default; override with
`VITE_API_URL` (see Configuration).

## Configuration

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Frontend, **build-time** | `http://localhost:8000` | Public API origin the browser calls, no trailing slash. Changing it requires a frontend rebuild/redeploy. |
| `CORS_ORIGINS` | Backend | `http://localhost:5173,http://localhost:8080` | Comma-separated frontend origins allowed to call the API, no trailing slashes. |
| `PYTHON_VERSION` | Backend (Render) | `3.12.7` | Python runtime on Render. |
| `NODE_VERSION` | Frontend (Render) | `20` | Node runtime for the static-site build. |
| `LOG_LEVEL` | Backend | `INFO` | Backend log verbosity. |

No API keys or secrets are required: the tutor runs entirely on the bundled
knowledge base.

## Deployment (Later)

This project is **deployment-ready but not deployed** — there are no live
links yet. When you're ready, [DEPLOYMENT.md](DEPLOYMENT.md) walks through
publishing on Render's free tier using the included `render.yaml` Blueprint
(`bangla-study-api` + `bangla-study-web`), including the two values you must
fill in after the first deploy: `VITE_API_URL` on the web service and
`CORS_ORIGINS` on the API service.

## Project Structure

```text
bangla-ai-study-assistant/
├── README.md               # this file
├── DEPLOYMENT.md           # deploy-later guide (Render free tier)
├── docker-compose.yml      # local: api :8000 + web :8080
├── render.yaml             # Render Blueprint (bangla-study-api + bangla-study-web)
├── backend/                # FastAPI app (app.main:app) + knowledge base
├── frontend/               # React + TypeScript (Vite) SPA
└── docs/
    ├── demo.svg            # animated 15s tour (embedded above)
    ├── architecture.svg    # system architecture diagram
    └── ui/                 # UI preview recreations
        ├── dashboard.svg
        ├── tutor-chat.svg
        ├── quiz.svg
        ├── math-solver.svg
        ├── flashcards.svg
        └── routine.svg
```

## Limitations

- **Rule-based tutor, not an LLM.** Answers come from a bundled knowledge
  base with keyword/topic matching (including common Banglish spellings).
  It cannot hold open-ended conversation, answer questions outside its
  content, or generate novel explanations — unmatched questions get a
  helpful fallback pointing to the closest topics.
- **Content scope.** Coverage focuses on core SSC/HSC chapters of the seven
  subjects; it is not a complete replacement for the full NCTB textbook,
  board question banks, or a human teacher.
- **Math solver scope.** Linear/quadratic equations and arithmetic
  expressions with step-by-step working; advanced calculus, geometry
  proofs, and word problems are out of scope.
- **Always verify with your textbook.** Content is study aid material —
  double-check formulas, definitions, and answers against your NCTB
  textbook and class notes before exams, and report anything that looks wrong.
- **No accounts/persistence guarantees.** Progress shown in the UI is
  session/local unless a database is added later; there is no student
  account system in this version.

## Roadmap Ideas

- Larger MCQ bank with previous years' board questions (বোর্ড প্রশ্ন)
- Optional LLM-backed tutor mode behind an API key, grounded in the same KB
- Student accounts with saved progress, streaks, and routines
- Bangla voice input/output for younger students
- Printable formula sheets and routine PDFs

---

Made for Bangladeshi students — **ভালো করে পড়ো, সফল হও!** 📚
