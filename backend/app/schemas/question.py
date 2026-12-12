"""Pydantic v2 schemas for questions and options."""

from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator


class LogicRuleSchema(BaseModel):
    id: str = Field(min_length=1, max_length=64)
    op: Literal["equals", "not_equals", "contains"]
    value: str = Field(default="", max_length=500)
    target_type: Literal["question", "ending"]
    target_question_id: str | None = None

QuestionType = Literal[
    "short_text",
    "long_text",
    "multiple_choice",
    "dropdown",
    "email",
    "number",
    "yes_no",
    "rating",
    "file_upload",
]


class QuestionOptionInput(BaseModel):
    id: str | None = None
    label: str = Field(min_length=1, max_length=255)

    @field_validator("label")
    @classmethod
    def clean_label(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Option label cannot be empty.")
        return cleaned


class QuestionCreateRequest(BaseModel):
    type: QuestionType = "short_text"
    title: str | None = Field(default=None, min_length=1, max_length=500)
    description: str | None = Field(default=None, max_length=1000)
    required: bool = False
    position: int | None = Field(default=None, ge=0)
    settings: dict[str, Any] | None = None
    logic: list[LogicRuleSchema] | None = None
    options: list[QuestionOptionInput] | None = None


class QuestionUpdateRequest(BaseModel):
    type: QuestionType | None = None
    title: str | None = Field(default=None, min_length=1, max_length=500)
    description: str | None = Field(default=None, max_length=1000)
    required: bool | None = None
    settings: dict[str, Any] | None = None
    logic: list[LogicRuleSchema] | None = None
    options: list[QuestionOptionInput] | None = None

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question title cannot be empty.")
        return cleaned


class QuestionReorderRequest(BaseModel):
    question_ids: list[str] = Field(min_length=1)
