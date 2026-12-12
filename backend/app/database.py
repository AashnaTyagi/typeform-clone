"""SQLAlchemy 2 database engine, session factory, and SQLite foreign key setup."""

from collections.abc import Generator
from pathlib import Path
from typing import Any

from sqlalchemy import create_engine, event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import get_settings


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""


def _enable_sqlite_foreign_keys(dbapi_connection: Any, _connection_record: Any) -> None:
    """Enforce SQLite foreign key constraints on every connection."""
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.close()


def create_db_engine(database_url: str) -> Engine:
    """Create a configured SQLAlchemy engine for the given database URL."""
    connect_args: dict[str, Any] = {}
    if database_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False
        if database_url != "sqlite:///:memory:":
            raw_path = database_url.removeprefix("sqlite:///")
            if raw_path and raw_path != ":memory:":
                Path(raw_path).parent.mkdir(parents=True, exist_ok=True)

    eng = create_engine(database_url, connect_args=connect_args, future=True)
    if database_url.startswith("sqlite"):
        event.listen(eng, "connect", _enable_sqlite_foreign_keys)
    return eng


def ensure_sqlite_migrations(eng: Engine) -> None:
    """Apply safe additive column migrations to existing local SQLite databases."""
    if not str(eng.url).startswith("sqlite"):
        return
    with eng.begin() as conn:
        user_cols = [row["name"] for row in conn.execute(text("PRAGMA table_info('users')")).mappings().all()]
        if user_cols and "password_hash" not in user_cols:
            conn.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NOT NULL DEFAULT ''"))
        if user_cols and "workspace_name" not in user_cols:
            conn.execute(text("ALTER TABLE users ADD COLUMN workspace_name VARCHAR(120)"))
        q_cols = [row["name"] for row in conn.execute(text("PRAGMA table_info('questions')")).mappings().all()]
        if q_cols and "logic" not in q_cols:
            conn.execute(text("ALTER TABLE questions ADD COLUMN logic JSON NOT NULL DEFAULT '[]'"))


settings = get_settings()
engine = create_db_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


def get_db() -> Generator[Session, None, None]:
    """Yield a database session per request and close it afterward."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
