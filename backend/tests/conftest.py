"""Pytest fixtures providing an isolated SQLite database and TestClient per test."""

from collections.abc import Generator
from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest
from sqlalchemy.orm import Session, sessionmaker

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.constants import DEFAULT_USER_DEMO_PASSWORD, DEFAULT_USER_EMAIL  # noqa: E402
from app.database import Base, create_db_engine, get_db  # noqa: E402
from app.main import create_app  # noqa: E402
from app.services.seed_service import seed_database_if_empty  # noqa: E402


@pytest.fixture()
def db_session_factory(tmp_path: Path) -> sessionmaker[Session]:
    db_file = tmp_path / "test_typeform.db"
    engine = create_db_engine(f"sqlite:///{db_file}")
    Base.metadata.create_all(bind=engine)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    with factory() as session:
        seed_database_if_empty(session)
    return factory


def _build_test_client(db_session_factory: sessionmaker[Session]) -> Generator[TestClient, None, None]:
    app = create_app()

    def override_get_db() -> Generator[Session, None, None]:
        db = db_session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture()
def anon_client(db_session_factory: sessionmaker[Session]) -> Generator[TestClient, None, None]:
    """Unauthenticated TestClient against an isolated seeded database."""
    yield from _build_test_client(db_session_factory)


@pytest.fixture()
def client(db_session_factory: sessionmaker[Session]) -> Generator[TestClient, None, None]:
    """TestClient authenticated as the seeded creator@example.com demo user."""
    for test_client in _build_test_client(db_session_factory):
        res = test_client.post(
            "/api/auth/login",
            json={"email": DEFAULT_USER_EMAIL, "password": DEFAULT_USER_DEMO_PASSWORD},
        )
        assert res.status_code == 200, res.text
        token = res.json()["access_token"]
        test_client.headers.update({"Authorization": f"Bearer {token}"})
        yield test_client
