"""Small in-process rate limiter for the unauthenticated public write endpoints.

Best-effort protection against scripted spam (fake responses, upload floods) without an
external service. State lives in memory per process, so limits reset on restart and are not
shared between instances, which suits the single-instance Render deployment.
"""

from collections import deque
from threading import Lock
import time

from fastapi import HTTPException, Request, status

from app.config import get_settings

WINDOW_SECONDS = 60.0


class SlidingWindowLimiter:
    """Allow at most `limit` hits per key within a rolling window."""

    def __init__(self, limit: int, window_seconds: float = WINDOW_SECONDS) -> None:
        self.limit = limit
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = {}
        self._lock = Lock()

    def check(self, key: str) -> float | None:
        """Record a hit. Returns seconds to wait if the key is over the limit, else None."""
        if self.limit <= 0:
            return None
        now = time.monotonic()
        with self._lock:
            hits = self._hits.setdefault(key, deque())
            while hits and now - hits[0] >= self.window:
                hits.popleft()
            if len(hits) >= self.limit:
                return max(1.0, self.window - (now - hits[0]))
            hits.append(now)
            if len(self._hits) > 10_000:  # bound memory: drop keys with no recent hits
                for stale in [k for k, v in self._hits.items() if not v or now - v[-1] >= self.window]:
                    del self._hits[stale]
            return None


def client_key(request: Request) -> str:
    """Identify the caller for rate limiting.

    Only when TRUST_PROXY_HEADERS is enabled (i.e. behind a known proxy such as Render) is
    X-Forwarded-For used, and then its LAST hop: that is the address the trusted proxy itself
    saw. Earlier hops are supplied by the client and could be rotated to dodge the limit.
    """
    if get_settings().trust_proxy_headers:
        hops = [h.strip() for h in request.headers.get("x-forwarded-for", "").split(",") if h.strip()]
        if hops:
            return hops[-1]
    return request.client.host if request.client else "unknown"


def enforce_public_write_limit(request: Request) -> None:
    """FastAPI dependency applied to public endpoints that create or change data."""
    limiter: SlidingWindowLimiter | None = getattr(request.app.state, "public_write_limiter", None)
    if limiter is None:
        return
    retry_after = limiter.check(client_key(request))
    if retry_after is not None:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests. Please wait a moment and try again.",
            headers={"Retry-After": str(int(retry_after))},
        )


def build_public_write_limiter() -> SlidingWindowLimiter:
    return SlidingWindowLimiter(get_settings().public_rate_limit_per_minute)
