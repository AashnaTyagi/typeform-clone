"""Health check router."""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.constants import APP_NAME
from app.database import get_db

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health_check(db: Session = Depends(get_db)) -> dict[str, str]:
    """Verify API and SQLite database connectivity."""
    db.execute(text("SELECT 1"))
    return {"status": "ok", "app": APP_NAME}
