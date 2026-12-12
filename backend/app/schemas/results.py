"""Pydantic v2 schemas for results, analytics, and response inspection."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class OptionCountOut(BaseModel):
    option_id: str
    label: str
    count: int
    percentage: float


class QuestionBreakdownOut(BaseModel):
    question_id: str
    type: str
    title: str
    position: int
    deleted: bool = False
    total_answers: int
    answered_count: int = 0
    stats: dict[str, Any] = Field(default_factory=dict)


class ResultsSummaryOut(BaseModel):
    form_id: str
    form_title: str
    views: int
    starts: int
    submissions: int
    completion_rate: float
    average_time_seconds: float | None = None
    questions: list[QuestionBreakdownOut] = Field(default_factory=list)


class ResponseAnswerCellOut(BaseModel):
    question_id: str
    question_title: str
    question_type: str
    raw_value: Any
    display_value: str


class ResponseListItemOut(BaseModel):
    id: str
    started_at: datetime
    submitted_at: datetime | None = None
    duration_seconds: float | None = None
    answers: dict[str, str] = Field(default_factory=dict)


class ResponseColumnOut(BaseModel):
    question_id: str
    title: str
    type: str
    deleted: bool = False


class ResponsesPageOut(BaseModel):
    total: int
    page: int
    page_size: int
    columns: list[ResponseColumnOut] = Field(default_factory=list)
    items: list[ResponseListItemOut] = Field(default_factory=list)


class ResponseDetailOut(BaseModel):
    id: str
    form_id: str
    started_at: datetime
    submitted_at: datetime | None = None
    duration_seconds: float | None = None
    answers: list[ResponseAnswerCellOut] = Field(default_factory=list)
