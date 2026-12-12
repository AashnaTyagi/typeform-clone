"""Abuse protection on public endpoints: per-client rate limit and upload body cap."""

from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

from app.config import get_settings
from app.routers import public as public_router
from app.services.rate_limit import SlidingWindowLimiter
from tests.conftest import _build_test_client

SEEDED_SLUG = "event-registration"  # published by the seed data


def test_sliding_window_limiter_blocks_then_recovers() -> None:
    limiter = SlidingWindowLimiter(limit=2, window_seconds=0.2)
    assert limiter.check("a") is None
    assert limiter.check("a") is None
    assert limiter.check("a") is not None  # third hit inside the window
    assert limiter.check("b") is None  # other clients are unaffected
    import time

    time.sleep(0.25)
    assert limiter.check("a") is None
    assert SlidingWindowLimiter(limit=0).check("a") is None  # 0 disables


def test_public_writes_are_rate_limited_per_client(
    db_session_factory: sessionmaker[Session], monkeypatch
) -> None:
    monkeypatch.setattr(get_settings(), "public_rate_limit_per_minute", 3)
    for client in _build_test_client(db_session_factory):
        res = client.post(
            "/api/auth/login", json={"email": "creator@example.com", "password": "demo1234"}
        )
        headers = {"Authorization": f"Bearer {res.json()['access_token']}"}
        slug = SEEDED_SLUG
        codes = [
            client.post(f"/api/public/forms/{slug}/view").status_code for _ in range(4)
        ]
        assert codes == [200, 200, 200, 429]
        blocked = client.post(f"/api/public/forms/{slug}/responses", json={"answers": []})
        assert blocked.status_code == 429
        assert "retry-after" in blocked.headers
        # Reading a public form is never limited, and creator routes are unaffected.
        assert client.get(f"/api/public/forms/{slug}").status_code == 200
        assert client.get("/api/forms", headers=headers).status_code == 200


def test_forwarded_for_only_trusted_when_configured(
    db_session_factory: sessionmaker[Session], monkeypatch
) -> None:
    monkeypatch.setattr(get_settings(), "public_rate_limit_per_minute", 1)
    for client in _build_test_client(db_session_factory):
        view = f"/api/public/forms/{SEEDED_SLUG}/view"
        # Untrusted: spoofed headers do not create fresh buckets.
        assert client.post(view, headers={"X-Forwarded-For": "1.1.1.1"}).status_code == 200
        assert client.post(view, headers={"X-Forwarded-For": "2.2.2.2"}).status_code == 429

    monkeypatch.setattr(get_settings(), "trust_proxy_headers", True)
    for client in _build_test_client(db_session_factory):
        view = f"/api/public/forms/{SEEDED_SLUG}/view"
        # Trusted proxy: the last hop identifies the client; a spoofed first hop is ignored.
        assert client.post(view, headers={"X-Forwarded-For": "9.9.9.9, 5.5.5.5"}).status_code == 200
        assert client.post(view, headers={"X-Forwarded-For": "8.8.8.8, 5.5.5.5"}).status_code == 429
        assert client.post(view, headers={"X-Forwarded-For": "6.6.6.6"}).status_code == 200


def test_oversized_upload_body_is_rejected_before_buffering(
    client: TestClient, anon_client: TestClient, monkeypatch, tmp_path: Path
) -> None:
    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))
    form = client.post("/api/forms", json={"title": "Big files"}).json()
    q = client.patch(
        f"/api/forms/{form['id']}/questions/{form['questions'][0]['id']}",
        json={"type": "file_upload", "settings": {"allowed_extensions": ["txt"]}},
    ).json()
    slug = client.post(f"/api/forms/{form['id']}/publish").json()["slug"]

    # Shrink the cap so the test stays fast; the router reads the body in chunks and stops early.
    monkeypatch.setattr(public_router, "MAX_UPLOAD_BODY_BYTES", 1024)
    res = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={q['id']}",
        files={"file": ("big.txt", b"x" * 4096, "text/plain")},
    )
    assert res.status_code == 413

    ok = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={q['id']}",
        files={"file": ("small.txt", b"x" * 100, "text/plain")},
    )
    assert ok.status_code == 201, ok.text
