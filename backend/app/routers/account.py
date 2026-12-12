"""Organization endpoints: workspace name, members and plan usage for the signed-in user."""

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.constants import FREE_PLAN_NAME, FREE_PLAN_RESPONSE_LIMIT
from app.database import get_db
from app.models import Form, Response, User
from app.schemas.account import OrgMemberOut, PlanUsageOut, WorkspaceUpdateRequest
from app.schemas.auth import UserOut
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/account", tags=["account"])


@router.patch("/workspace", response_model=UserOut)
def update_workspace(
    payload: WorkspaceUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserOut:
    current_user.workspace_name = payload.workspace_name
    db.add(current_user)
    db.commit()
    db.refresh(current_user)
    return UserOut.model_validate(current_user)


@router.get("/members", response_model=list[OrgMemberOut])
def list_members(current_user: User = Depends(get_current_user)) -> list[OrgMemberOut]:
    # Team sharing is not available in this build: the signed-in user is the only member.
    return [
        OrgMemberOut(
            id=current_user.id,
            name=current_user.name,
            email=current_user.email,
            role="owner",
        )
    ]


@router.get("/usage", response_model=PlanUsageOut)
def get_usage(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PlanUsageOut:
    used = db.scalar(
        select(func.count(Response.id))
        .join(Form, Form.id == Response.form_id)
        .where(Form.user_id == current_user.id, Response.submitted_at.is_not(None))
    )
    return PlanUsageOut(
        plan=FREE_PLAN_NAME,
        responses_used=int(used or 0),
        response_limit=FREE_PLAN_RESPONSE_LIMIT,
        member_count=1,
    )
