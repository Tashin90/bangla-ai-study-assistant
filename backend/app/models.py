"""Request models with strict validation (unknown fields are rejected)."""

from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class TutorChatRequest(StrictModel):
    message: str = Field(min_length=1, max_length=2000)
    subject_id: str | None = Field(default=None, max_length=32)


class QuizGenerateRequest(StrictModel):
    subject_id: str = Field(min_length=1, max_length=32)
    topic_id: str | None = Field(default=None, max_length=64)
    difficulty: Literal["easy", "medium", "hard", "mixed"] = "mixed"
    count: int = Field(default=10, ge=1, le=20)


MathType = Literal[
    "linear",
    "quadratic",
    "percentage",
    "ratio",
    "average",
    "interest",
    "geometry",
    "trigonometry",
]


class MathSolveRequest(StrictModel):
    problem: str = Field(min_length=1, max_length=500)
    type: MathType | None = None


class RoutineRequest(StrictModel):
    class_level: int = Field(ge=6, le=12)
    exam_date: date
    weak_subjects: list[str] = Field(default_factory=list, max_length=7)
    hours_per_day: float = Field(gt=0, le=16)
