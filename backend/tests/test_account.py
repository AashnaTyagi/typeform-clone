"""Organization menu endpoints: workspace name, members, plan usage and safe migration."""

from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from app.constants import DEFAULT_USER_EMAIL, FREE_PLAN_RESPONSE_LIMIT
from app.database import ensure_sqlite_migrations


def test_account_endpoints_require_auth(anon_client: TestClient) -> None:
    assert anon_client.get("/api/account/members").status_code == 401
    assert anon_client.get("/api/account/usage").status_code == 401
    assert (
        anon_client.patch("/api/account/workspace", json={"workspace_name": "X"}).status_code
        == 401
    )


def test_workspace_name_update_persists_and_validates(client: TestClient) -> None:
    me = client.get("/api/auth/me").json()
    assert me["workspace_name"] is None

    res = client.patch("/api/account/workspace", json={"workspace_name": "  Acme Research  "})
    assert res.status_code == 200, res.text
    assert res.json()["workspace_name"] == "Acme Research"
    assert res.json()["email"] == DEFAULT_USER_EMAIL
    assert client.get("/api/auth/me").json()["workspace_name"] == "Acme Research"

    assert client.patch("/api/account/workspace", json={"workspace_name": "   "}).status_code == 422
    assert (
        client.patch("/api/account/workspace", json={"workspace_name": "x" * 121}).status_code
        == 422
    )
    assert client.get("/api/auth/me").json()["workspace_name"] == "Acme Research"


def test_members_lists_only_signed_in_owner(client: TestClient) -> None:
    res = client.get("/api/account/members")
    assert res.status_code == 200
    members = res.json()
    assert len(members) == 1
    assert members[0]["email"] == DEFAULT_USER_EMAIL
    assert members[0]["role"] == "owner"


def test_usage_counts_only_own_submitted_responses(
    client: TestClient, anon_client: TestClient
) -> None:
    forms = client.get("/api/forms").json()
    expected = sum(f["response_count"] for f in forms)
    usage = client.get("/api/account/usage").json()
    assert usage["plan"] == "Free"
    assert usage["response_limit"] == FREE_PLAN_RESPONSE_LIMIT
    assert usage["member_count"] == 1
    assert usage["responses_used"] == expected > 0

    signup = anon_client.post(
        "/api/auth/signup",
        json={"email": "new.owner@example.com", "password": "secure-password-1"},
    )
    token = signup.json()["access_token"]
    other = anon_client.get(
        "/api/account/usage", headers={"Authorization": f"Bearer {token}"}
    ).json()
    assert other["responses_used"] == 0


def test_migration_adds_workspace_name_to_existing_users_table(tmp_path: Path) -> None:
    engine = create_engine(f"sqlite:///{tmp_path / 'old.db'}")
    with engine.begin() as conn:
        conn.execute(
            text(
                "CREATE TABLE users (id VARCHAR(64) PRIMARY KEY, name VARCHAR(120) NOT NULL, "
                "email VARCHAR(255) NOT NULL, password_hash VARCHAR(255) NOT NULL DEFAULT '', "
                "created_at DATETIME NOT NULL)"
            )
        )
        conn.execute(
            text(
                "INSERT INTO users (id, name, email, created_at) "
                "VALUES ('u1', 'Old', 'old@example.com', '2026-01-01')"
            )
        )

    ensure_sqlite_migrations(engine)
    ensure_sqlite_migrations(engine)  # idempotent

    with engine.connect() as conn:
        cols = [r["name"] for r in conn.execute(text("PRAGMA table_info('users')")).mappings()]
        assert "workspace_name" in cols
        row = conn.execute(text("SELECT name, workspace_name FROM users")).one()
        assert row == ("Old", None)
