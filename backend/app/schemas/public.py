"""Pydantic v2 schemas for public respondent flow."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.schemas.form import (
    FormSettingsConfig,
    ThankYouConfig,
    ThemeConfig,
    WelcomeScreenConfig,
)
from app.schemas.question import LogicRuleSchema


class PublicOptionOut(BaseModel):
    id: str
    label: str
    position: int


class PublicQuestionOut(BaseModel):
    id: str
    type: str
    title: str
    description: str | None = None
    required: bool
    position: int
    settings: dict[str, Any]
    logic: list[LogicRuleSchema] = Field(default_factory=list)
    options: list[PublicOptionOut] = Field(default_factory=list)


class PublicFormResponse(BaseModel):
    id: str
    slug: str
    title: str
    theme: ThemeConfig
    welcome_screen: WelcomeScreenConfig
    thankyou: ThankYouConfig
    settings: FormSettingsConfig
    questions: list[PublicQuestionOut] = Field(default_factory=list)


class AnswerItemInput(BaseModel):
    question_id: str
    value: Any


class StartResponseRequest(BaseModel):
    answers: list[AnswerItemInput] = Field(default_factory=list)


class StartResponseOut(BaseModel):
    response_id: str
    started_at: datetime
    saved_question_ids: list[str] = Field(default_factory=list)


class SaveAnswersRequest(BaseModel):
    answers: list[AnswerItemInput] = Field(min_length=1)


class SaveAnswersOut(BaseModel):
    response_id: str
    saved_question_ids: list[str]


class SubmitResponseRequest(BaseModel):
    answers: list[AnswerItemInput] = Field(default_factory=list)


class SubmitResponseOut(BaseModel):
    response_id: str
    submitted_at: datetime
    thankyou: ThankYouConfig


class UploadedFileOut(BaseModel):
    file_id: str
    filename: str
    size_bytes: int
    content_type: str
