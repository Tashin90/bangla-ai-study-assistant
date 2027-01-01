![Bangla AI Study Assistant — পড়াশোনা হোক সহজ](docs/banner.svg)

# 🇧🇩 Bangla AI Study Assistant

### পড়াশোনা হোক সহজ — an AI tutor for Bangladeshi students (Class 6–12, SSC & HSC)

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-backend-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-frontend-646CFF?logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![Status](https://img.shields.io/badge/status-deployment--ready%20(not%20live%20yet)-orange)
![License](https://img.shields.io/badge/license-MIT-green)
![Subjects](https://img.shields.io/badge/subjects-7-065f46)
![Topics](https://img.shields.io/badge/topics-36-0f766e)
![MCQ](https://img.shields.io/badge/MCQ%20questions-84-f59e0b)
![Flashcards](https://img.shields.io/badge/flashcards-49-2563eb)
![Formulas](https://img.shields.io/badge/formulas-89-7c3aed)
![Tests](https://img.shields.io/badge/backend%20tests-60%20passed-brightgreen)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)

> **Status:** Deployment-ready, **not deployed yet** — there is no live URL. Run it
> locally with Docker or the dev servers below; when you're ready to publish,
> follow [DEPLOYMENT.md](DEPLOYMENT.md) (free-tier Render Blueprint included).

![Animated demo: ask in Bangla → tutor explanation → MCQ quiz → math steps → study routine](docs/demo.svg)

*15-second animated tour: প্রশ্ন (question) → ব্যাখ্যা (explanation) → MCQ → গণিতের ধাপ (math steps) → রুটিন (routine).*

---

## Table of Contents

- [Overview](#overview)
- [Highlights](#highlights)
- [Why This Project?](#why-this-project)
- [UI Preview](#ui-preview)
- [Features](#features)
- [Content Coverage](#content-coverage)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Tech Stack](#tech-stack)
- [Run Locally](#run-locally)
- [Configuration](#configuration)
- [Testing](#testing)
- [Deployment (Later)](#deployment-later)
- [Project Structure](#project-structure)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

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

## Highlights

- 🗣️ **Ask in your own language** — Bangla script, Banglish (Romanized Bangla), or English; the tutor detects the style and replies accordingly.
- 📚 **7 subjects, 36 topics** aligned to the NCTB SSC/HSC structure, each with simple + detailed Bangla explanations, examples, formulas, and common mistakes.
- 📝 **84 MCQ questions** with instant feedback and Bangla explanations — not just an answer key.
- ➗ **Step-by-step math solver** (linear, quadratic, percentage, ratio, average, interest, geometry, trigonometry basics) with every working step labelled in Bangla.
- 🃏 **49 flashcards** and **89 formulas** for fast pre-exam revision.
- 📅 **Study routine planner** that gives weak subjects extra slots and counts down to the exam date.
- 🔌 **No API key, no cost** — the tutor runs on a bundled knowledge base, so it is fast, predictable, and safe for school use.
- 🧪 **Tested** — 60 backend tests passing, TypeScript typecheck and production build clean.

## Why This Project?

Most study tools assume students learn in English. In Bangladesh, millions of
SSC/HSC students think in Bangla, type in Banglish (`Newton er law bujhao`),
and revise from NCTB textbooks the night before an exam. English-first tools
add a language barrier on top of the subject barrier.

Bangla AI Study Assistant removes that barrier: students ask the way they
actually write, get explanations in Bangla with worked examples, practise
board-pattern MCQs with reasons, and follow a routine built around their weak
subjects — free, without any paid AI subscription.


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

| Feature | What it does | Endpoint |
|---|---|---|
| 🤖 AI Tutor Chat | Bangla/Banglish/English Q&A with step-by-step explanations, examples, follow-ups | `POST /api/tutor/chat` |
| 📝 MCQ Quiz | Subject/chapter quizzes with timer, score, instant feedback + explanations | `POST /api/quiz/generate` |
| ➗ Math Solver | Step-by-step working for equations and arithmetic topics | `POST /api/math/solve` |
| 🃏 Flashcards | Flip cards with self-grading and mastery tracking | `GET /api/flashcards` |
| ƒx Formula Sheet | Searchable chapter-wise formulas with Bangla usage notes | `GET /api/formulas` |
| 📅 Routine Planner | Weekly timetable from class, exam date and weak subjects | `POST /api/routine` |
| 📚 Subjects & Topics | Browsable catalogue of 7 subjects / 36 topics | `GET /api/subjects`, `GET /api/subjects/{id}/topics` |
| ❤️ Health | Liveness + content counts for Docker/Render checks | `GET /healthz`, `GET /api/health` |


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

## Content Coverage

Verified from the bundled knowledge base (`backend/app/content.py`,
`backend/app/quiz_data.py`):

| Subject | Topics | MCQ questions | Flashcards | Formulas |
|---|---:|---:|---:|---:|
| Mathematics (গণিত) | 6 | 12 | 7 | 18 |
| Physics (পদার্থবিজ্ঞান) | 5 | 12 | 7 | 17 |
| Chemistry (রসায়ন) | 5 | 12 | 7 | 11 |
| Biology (জীববিজ্ঞান) | 5 | 12 | 7 | 10 |
| Bangla (বাংলা) | 5 | 12 | 7 | 10 |
| English (ইংরেজি) | 5 | 12 | 7 | 13 |
| ICT (তথ্য ও যোগাযোগ প্রযুক্তি) | 5 | 12 | 7 | 10 |
| **Total** | **36** | **84** | **49** | **89** |

Every topic includes a simple explanation, a detailed explanation, key
formulas/rules, worked examples, and common mistakes — in Bangla, with
Banglish and English summaries.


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
| `POST` | `/api/tutor/chat` | Ask the tutor — `{ "message": "নিউটনের সূত্র বুঝাও", "subject_id": "physics" }` → Bangla explanation with steps/examples |
| `POST` | `/api/quiz/generate` | Generate an MCQ quiz — `{ "subject_id": "physics", "topic_id": "motion", "difficulty": "mixed", "count": 10 }` → questions, options, answers, explanations |
| `POST` | `/api/math/solve` | Solve step by step — `{ "problem": "x^2 - 5x + 6 = 0" }` → ordered working steps + final answer |
| `GET` | `/api/formulas` | Formula sheet (filter with `?subject=physics`) |
| `GET` | `/api/flashcards` | Flashcard decks/cards (filter with `?subject=biology`) |
| `POST` | `/api/routine` | Build a weekly study routine — `{ "class_level": 10, "exam_date": "2027-04-15", "weak_subjects": ["chemistry", "physics"], "hours_per_day": 4 }` |

Example:

```bash
curl -X POST http://localhost:8000/api/tutor/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Newton er second law bujhao", "subject_id": "physics"}' 
```

### Example requests & responses

**Ask the tutor (Banglish in, Bangla explanation out):**

```bash
curl -X POST http://localhost:8000/api/tutor/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Newton er second law bujhao", "subject_id": "physics"}' 
```

```json
{
  "reply": "📌 নিউটনের দ্বিতীয় সূত্র — ধাপে ধাপে ব্যাখ্যা … F = m × a …",
  "subject_id": "physics",
  "topic_id": "newton-laws",
  "language": "banglish",
  "intent": "explain",
  "suggestions": ["আরেকটা উদাহরণ দাও", "MCQ দাও", "সূত্রগুলো দাও"]
}
```

**Solve math step by step:**

```bash
curl -X POST http://localhost:8000/api/math/solve \
  -H "Content-Type: application/json" \
  -d '{"problem": "2x + 5 = 15"}'
```

```json
{
  "steps": ["2x = 15 − 5 = 10", "x = 10 ÷ 2 = 5"],
  "answer": "x = 5"
}
```

**Generate a quiz:**

```bash
curl -X POST http://localhost:8000/api/quiz/generate \
  -H "Content-Type: application/json" \
  -d '{"subject_id": "physics", "count": 5}'
```

> Response field names follow the live API; open `http://localhost:8000/docs`
> while running locally for the exact, always-current schemas.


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

## Testing

Backend (60 tests: API, tutor engine, math solver):

```bash
cd backend
pip install -r requirements-dev.txt
ruff check app tests
pytest -q          # 60 passed
```

Frontend:

```bash
cd frontend
npm ci
npm run typecheck  # TypeScript, no errors
npm run build      # production build
```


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
├── LICENSE                 # MIT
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

## Roadmap

- Larger MCQ bank with previous years' board questions (বোর্ড প্রশ্ন)
- Optional LLM-backed tutor mode behind an API key, grounded in the same KB
- Student accounts with saved progress, streaks, and routines
- Bangla voice input/output for younger students
- Printable formula sheets and routine PDFs
- Bangla voice input/output and read-aloud explanations
- Mobile app (PWA first) with offline revision packs
- Teacher dashboard: class progress and weak-topic analytics
- More subjects (Higher Math, Accounting, Geography) and Class 6–8 coverage

## Contributing

Contributions are welcome — especially new topics, MCQ questions, and
Bangla explanations.

1. Fork the repository and create a branch: `git checkout -b feat/my-change`
2. Add content in `backend/app/content.py` / `backend/app/quiz_data.py`
   (keep explanations accurate and in simple Bangla), or code in
   `backend/app/` / `frontend/src/`.
3. Run the checks: `ruff check app tests && pytest -q` (backend) and
   `npm run typecheck && npm run build` (frontend).
4. Open a pull request describing what you added and how you verified it.

Please double-check educational content against NCTB textbooks before
submitting.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

Built by **[Tashin90](https://github.com/Tashin90)** for Bangladeshi students.


---

Made for Bangladeshi students — **ভালো করে পড়ো, সফল হও!** 📚
