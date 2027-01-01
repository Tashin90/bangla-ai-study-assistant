"""Security middleware: headers, request IDs, rate limiting, API key."""

from __future__ import annotations

import hmac
import json
import logging
import re
import time
import uuid
from collections import defaultdict, deque

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

logger = logging.getLogger("study_assistant")

_REQUEST_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,64}$")

SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    "Cache-Control": "no-store",
    "Cross-Origin-Opener-Policy": "same-origin",
}


class RateLimiter:
    """In-memory fixed-window limiter (per client IP)."""

    def __init__(self, limit_per_minute: int) -> None:
        self.limit = limit_per_minute
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        window = self._hits[key]
        while window and now - window[0] >= 60:
            window.popleft()
        if len(window) >= self.limit:
            retry_after = max(1, int(60 - (now - window[0])))
            return False, retry_after
        window.append(now)
        return True, 0


class SecurityMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, *, api_key: str | None, rate_limit: int,
                 production: bool) -> None:
        super().__init__(app)
        self.api_key = api_key
        self.production = production
        self.limiter = RateLimiter(rate_limit)

    async def dispatch(self, request: Request, call_next) -> Response:
        started = time.monotonic()
        incoming_id = request.headers.get("x-request-id", "")
        request_id = incoming_id if _REQUEST_ID_RE.match(incoming_id) else uuid.uuid4().hex
        request.state.request_id = request_id

        response: Response
        path = request.url.path
        if path.startswith("/api/"):
            client = request.client.host if request.client else "unknown"
            allowed, retry_after = self.limiter.check(client)
            if not allowed:
                response = JSONResponse(
                    {"detail": "অনেক বেশি অনুরোধ — একটু পরে আবার চেষ্টা করো।"},
                    status_code=429,
                )
                response.headers["Retry-After"] = str(retry_after)
                return self._finish(request, response, request_id, started)
            if (
                self.api_key
                and request.method == "POST"
                and not hmac.compare_digest(
                    request.headers.get("x-api-key", ""), self.api_key
                )
            ):
                response = JSONResponse(
                    {"detail": "সঠিক X-API-Key হেডার প্রয়োজন।"}, status_code=401
                )
                return self._finish(request, response, request_id, started)

        response = await call_next(request)
        return self._finish(request, response, request_id, started)

    def _finish(
        self, request: Request, response: Response, request_id: str, started: float
    ) -> Response:
        for header, value in SECURITY_HEADERS.items():
            response.headers.setdefault(header, value)
        if self.production:
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        response.headers["X-Request-ID"] = request_id
        duration_ms = round((time.monotonic() - started) * 1000, 2)
        logger.info(
            json.dumps(
                {
                    "request_id": request_id,
                    "method": request.method,
                    "path": request.url.path,
                    "status": response.status_code,
                    "duration_ms": duration_ms,
                },
                ensure_ascii=False,
            )
        )
        return response
