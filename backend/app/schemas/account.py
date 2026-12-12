"""Pydantic schemas for organization / account endpoints."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class WorkspaceUpdateRequest(BaseModel):
    workspace_name: str = Field(max_length=120)

    @field_validator("workspace_name")
    @classmethod
    def _strip_and_require(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Workspace name cannot be empty.")
        return cleaned


class OrgMemberOut(BaseModel):
    id: str
    name: str
    email: str
    role: Literal["owner"]


class PlanUsageOut(BaseModel):
    plan: str
    responses_used: int
    response_limit: int
    member_count: int
