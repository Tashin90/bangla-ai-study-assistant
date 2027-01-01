"""Bangla AI Study Assistant — FastAPI backend.

Knowledge-base tutor (no external LLM key required) with an LLM-pluggable
engine interface. See README.md for the API contract and configuration.
"""

from __future__ import annotations

import logging
import random
import time
from typing import Any

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import Settings, load_settings
from .content import SUBJECTS, TOPICS, all_topics, get_subject, public_topic
from .math_solver import MathSolveError, solve
from .models import (
    MathSolveRequest,
    QuizGenerateRequest,
    RoutineRequest,
    TutorChatRequest,
)
from .planner import build_routine
from .quiz_data import FLASHCARDS, QUESTIONS
from .security import SecurityMiddleware
from .tutor import get_engine

logging.basicConfig(level=logging.INFO, format="%(message)s")

_STARTED_AT = time.monotonic()


def _counts() -> tuple[int, int, int]:
    return len(SUBJECTS), len(all_topics()), len(QUESTIONS)


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or load_settings()
    engine = get_engine(settings.llm_provider, settings.llm_model, settings.llm_api_key)

    app = FastAPI(
        title="Bangla AI Study Assistant API",
        version=settings.version,
        docs_url=None if settings.is_production else "/docs",
        redoc_url=None if settings.is_production else "/redoc",
        openapi_url=None if settings.is_production else "/openapi.json",
    )
    app.state.settings = settings
    app.state.engine = engine

    app.add_middleware(
        SecurityMiddleware,
        api_key=settings.api_key,
        rate_limit=settings.rate_limit_per_minute,
        production=settings.is_production,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=list(settings.cors_origins),
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-API-Key", "X-Request-ID"],
        expose_headers=["X-Request-ID"],
        max_age=600,
    )

    @app.exception_handler(RequestValidationError)
    async def validation_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={"detail": "অনুরোধের তথ্য সঠিক নয়।", "errors": exc.errors()},
        )

    # -------------------------------------------------------------- health
    def health_payload() -> dict[str, Any]:
        subjects, topics, questions = _counts()
        return {
            "status": "ok",
            "version": settings.version,
            "environment": settings.environment,
            "uptime_seconds": round(time.monotonic() - _STARTED_AT, 1),
            "subjects": subjects,
            "topics": topics,
            "questions": questions,
        }

    @app.get("/healthz")
    async def healthz() -> dict[str, Any]:
        return health_payload()

    @app.get("/api/health")
    async def api_health() -> dict[str, Any]:
        payload = health_payload()
        payload["engine"] = engine.name
        payload["model"] = engine.model
        payload["llm_provider"] = settings.llm_provider
        payload["flashcards"] = len(FLASHCARDS)
        return payload

    # ------------------------------------------------------------ subjects
    def subject_summary(subject: dict[str, Any]) -> dict[str, Any]:
        sid = subject["id"]
        return {
            "id": sid,
            "name_en": subject["name_en"],
            "name_bn": subject["name_bn"],
            "icon": subject["icon"],
            "color": subject["color"],
            "topic_count": len(TOPICS.get(sid, [])),
            "question_count": sum(1 for q in QUESTIONS if q["subject_id"] == sid),
            "description": subject["description"],
        }

    @app.get("/api/subjects")
    async def list_subjects() -> dict[str, Any]:
        return {"subjects": [subject_summary(s) for s in SUBJECTS]}

    @app.get("/api/subjects/{subject_id}/topics")
    async def subject_topics(subject_id: str) -> dict[str, Any]:
        subject = get_subject(subject_id)
        if subject is None:
            raise HTTPException(status_code=404, detail="বিষয়টি পাওয়া যায়নি।")
        return {
            "subject": subject_summary(subject),
            "topics": [public_topic(t) for t in TOPICS[subject_id]],
        }

    # --------------------------------------------------------------- tutor
    @app.post("/api/tutor/chat")
    async def tutor_chat(payload: TutorChatRequest) -> dict[str, Any]:
        if payload.subject_id and get_subject(payload.subject_id) is None:
            raise HTTPException(status_code=404, detail="বিষয়টি পাওয়া যায়নি।")
        return engine.chat(payload.message, payload.subject_id)

    # ---------------------------------------------------------------- quiz
    @app.post("/api/quiz/generate")
    async def quiz_generate(payload: QuizGenerateRequest) -> dict[str, Any]:
        if get_subject(payload.subject_id) is None:
            raise HTTPException(status_code=404, detail="বিষয়টি পাওয়া যায়নি।")
        pool = [q for q in QUESTIONS if q["subject_id"] == payload.subject_id]
        if payload.topic_id:
            topic_pool = [q for q in pool if q["topic_id"] == payload.topic_id]
            if not topic_pool:
                raise HTTPException(
                    status_code=404, detail="এই বিষয়ে টপিকটি পাওয়া যায়নি।"
                )
            pool = topic_pool
        if payload.difficulty != "mixed":
            preferred = [q for q in pool if q["difficulty"] == payload.difficulty]
            rest = [q for q in pool if q["difficulty"] != payload.difficulty]
            random.shuffle(preferred)
            random.shuffle(rest)
            # Prefer the requested difficulty; top up from the rest of the
            # pool (keeping honest difficulty labels) if it runs short.
            selected = (preferred + rest)[: payload.count]
        else:
            selected = random.sample(pool, min(payload.count, len(pool)))
        return {"subject_id": payload.subject_id, "questions": selected}

    # ---------------------------------------------------------------- math
    @app.post("/api/math/solve")
    async def math_solve(payload: MathSolveRequest) -> dict[str, Any]:
        try:
            return solve(payload.problem, payload.type)
        except MathSolveError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

    # ------------------------------------------------------------ formulas
    @app.get("/api/formulas")
    async def formulas(
        subject_id: str | None = Query(default=None, max_length=32),
    ) -> dict[str, Any]:
        if subject_id and get_subject(subject_id) is None:
            raise HTTPException(status_code=404, detail="বিষয়টি পাওয়া যায়নি।")
        result = [
            {
                "subject_id": sid,
                "topic_id": topic["id"],
                "name": formula["name"],
                "formula": formula["formula"],
                "note": formula["note"],
            }
            for sid, topic in all_topics()
            if subject_id is None or sid == subject_id
            for formula in topic["key_formulas"]
        ]
        return {"formulas": result}

    # ---------------------------------------------------------- flashcards
    @app.get("/api/flashcards")
    async def flashcards(
        subject_id: str | None = Query(default=None, max_length=32),
    ) -> dict[str, Any]:
        if subject_id and get_subject(subject_id) is None:
            raise HTTPException(status_code=404, detail="বিষয়টি পাওয়া যায়নি।")
        cards = [
            card
            for card in FLASHCARDS
            if subject_id is None or card["subject_id"] == subject_id
        ]
        return {"flashcards": cards}

    # ------------------------------------------------------------- routine
    @app.post("/api/routine")
    async def routine(payload: RoutineRequest) -> dict[str, Any]:
        try:
            return build_routine(
                class_level=payload.class_level,
                exam_date=payload.exam_date,
                weak_subjects=payload.weak_subjects,
                hours_per_day=payload.hours_per_day,
            )
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

    return app


app = create_app()
