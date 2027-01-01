"""Runtime configuration from environment variables (no secrets in code)."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    environment: str = "development"
    version: str = "1.0.0"
    cors_origins: tuple[str, ...] = (
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    )
    api_key: str | None = None
    rate_limit_per_minute: int = 60
    # LLM-pluggable: "knowledge-base" (default, no key needed) or a future
    # provider name such as "openai"/"anthropic" with LLM_API_KEY set.
    llm_provider: str = "knowledge-base"
    llm_model: str = "kb-tutor-v1"
    llm_api_key: str | None = None

    @property
    def is_production(self) -> bool:
        return self.environment.lower() in {"production", "prod"}


def load_settings() -> Settings:
    origins_raw = os.getenv("CORS_ORIGINS", "").strip()
    origins = (
        tuple(origin.strip() for origin in origins_raw.split(",") if origin.strip())
        if origins_raw
        else Settings().cors_origins
    )
    try:
        rate_limit = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
    except ValueError:
        rate_limit = 60
    return Settings(
        environment=os.getenv("ENVIRONMENT", "development").strip() or "development",
        version=os.getenv("APP_VERSION", "1.0.0").strip() or "1.0.0",
        cors_origins=origins,
        api_key=os.getenv("STUDY_API_KEY") or None,
        rate_limit_per_minute=max(1, rate_limit),
        llm_provider=os.getenv("LLM_PROVIDER", "knowledge-base").strip()
        or "knowledge-base",
        llm_model=os.getenv("LLM_MODEL", "kb-tutor-v1").strip() or "kb-tutor-v1",
        llm_api_key=os.getenv("LLM_API_KEY") or None,
    )
