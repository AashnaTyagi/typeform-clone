"""FastAPI application entrypoint."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.constants import APP_NAME
from app.database import Base, SessionLocal, engine, ensure_sqlite_migrations
from app.routers import account, auth, forms, health, public, questions, results
from app.services.rate_limit import build_public_write_limiter
from app.services.seed_service import seed_database_if_empty


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize SQLite schema, run safe column migrations, and seed demo data."""
    Base.metadata.create_all(bind=engine)
    ensure_sqlite_migrations(engine)
    if get_settings().seed_on_start:
        with SessionLocal() as db:
            seed_database_if_empty(db)
    yield


def create_app() -> FastAPI:
    """Construct and configure the FastAPI application."""
    settings = get_settings()
    application = FastAPI(
        title=f"{APP_NAME} API",
        version="1.0.0",
        lifespan=lifespan,
    )

    application.state.public_write_limiter = build_public_write_limiter()

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(health.router)
    application.include_router(auth.router)
    application.include_router(account.router)
    application.include_router(forms.router)
    application.include_router(questions.router)
    application.include_router(public.router)
    application.include_router(results.router)

    return application


app = create_app()
