"""Pydantic v2 schemas for forms and form configuration."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.question import LogicRuleSchema


class ThemeConfig(BaseModel):
    bg_color: str = "#FFFFFF"
    text_color: str = "#2A222B"
    accent_color: str = "#3C323E"
    button_color: str = "#3C323E"
    button_text_color: str = "#FFFFFF"
    font_family: Literal["Inter", "Newsreader", "DM Sans", "JetBrains Mono"] = "Inter"


class WelcomeScreenConfig(BaseModel):
    enabled: bool = False
    title: str = Field(default="Welcome", max_length=255)
    description: str = Field(default="", max_length=1000)
    button_text: str = Field(default="Get started", min_length=1, max_length=40)


class ThankYouConfig(BaseModel):
    title: str = Field(default="Thank you for your response!", min_length=1, max_length=255)
    description: str = Field(default="", max_length=1000)
    button_text: str = Field(default="Submit another response", min_length=1, max_length=60)
    show_button: bool = True


class FormSettingsConfig(BaseModel):
    """Focused form display and access settings."""

    show_progress_bar: bool = True
    show_navigation_arrows: bool = True
    show_question_number: bool = True
    confirm_button_text: str = Field(default="OK", min_length=1, max_length=40)
    hide_branding: bool = False
    free_navigation: bool = False
    closes_at: datetime | None = None
    max_responses: int | None = Field(default=None, ge=1, le=1_000_000)
    closed_message: str | None = Field(default=None, max_length=500)

    @field_validator("closed_message")
    @classmethod
    def normalize_closed_message(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class QuestionOptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    label: str
    position: int


class QuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    form_id: str
    type: str
    title: str
    description: str | None = None
    required: bool
    position: int
    settings: dict[str, object]
    logic: list[LogicRuleSchema] = Field(default_factory=list)
    options: list[QuestionOptionOut] = Field(default_factory=list)
    replaced_question_id: str | None = None


class FormListItem(BaseModel):
    id: str
    title: str
    slug: str
    status: Literal["draft", "published"]
    views: int
    response_count: int
    start_count: int
    completion_rate: float
    question_count: int
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None = None


class FormDetailResponse(BaseModel):
    id: str
    user_id: str
    title: str
    slug: str
    status: Literal["draft", "published"]
    theme: ThemeConfig
    welcome_screen: WelcomeScreenConfig
    thankyou: ThankYouConfig
    settings: FormSettingsConfig
    views: int
    created_at: datetime
    updated_at: datetime
    published_at: datetime | None = None
    has_unpublished_changes: bool = False
    questions: list[QuestionOut] = Field(default_factory=list)


class FormCreateRequest(BaseModel):
    title: str = Field(default="New form", min_length=1, max_length=255)
    starter_type: str | None = None

    @field_validator("title")
    @classmethod
    def strip_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Form title cannot be empty.")
        return cleaned


class FormUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=255)
    slug: str | None = Field(default=None, min_length=3, max_length=80)
    theme: ThemeConfig | None = None
    welcome_screen: WelcomeScreenConfig | None = None
    thankyou: ThankYouConfig | None = None
    settings: FormSettingsConfig | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Form title cannot be empty.")
        return cleaned

    @field_validator("slug")
    @classmethod
    def validate_slug(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().lower()
        if not cleaned.replace("-", "").isalnum():
            raise ValueError("Slug may only contain lowercase letters, numbers, and hyphens.")
        return cleaned
