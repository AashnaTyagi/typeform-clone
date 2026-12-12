"""Form ORM model."""

from datetime import datetime, timezone
from typing import Any
import uuid

from sqlalchemy import DateTime, ForeignKey, Index, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.constants import (
    DEFAULT_FORM_SETTINGS,
    DEFAULT_THANKYOU_SCREEN,
    DEFAULT_THEME,
    DEFAULT_WELCOME_SCREEN,
)
from app.database import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Form(Base):
    """Form definition, theme/thank-you config, and published snapshot."""

    __tablename__ = "forms"
    __table_args__ = (
        Index("ix_forms_user_updated", "user_id", "updated_at"),
    )

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(
        String(64),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False, default="Untitled form")
    slug: Mapped[str] = mapped_column(String(120), unique=True, nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="draft", index=True)
    theme: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=lambda: dict(DEFAULT_THEME))
    welcome_screen: Mapped[dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
        default=lambda: dict(DEFAULT_WELCOME_SCREEN),
    )
    thankyou: Mapped[dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
        default=lambda: dict(DEFAULT_THANKYOU_SCREEN),
    )
    settings: Mapped[dict[str, Any]] = mapped_column(
        JSON,
        nullable=False,
        default=lambda: dict(DEFAULT_FORM_SETTINGS),
    )
    published_snapshot: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    views: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=_utcnow,
        onupdate=_utcnow,
        nullable=False,
    )
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="forms")
    questions: Mapped[list["Question"]] = relationship(
        "Question",
        back_populates="form",
        cascade="all, delete-orphan",
        order_by="Question.position",
    )
    responses: Mapped[list["Response"]] = relationship(
        "Response",
        back_populates="form",
        cascade="all, delete-orphan",
    )
