"""Form management REST endpoints (authenticated per user)."""

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas.form import (
    FormCreateRequest,
    FormDetailResponse,
    FormListItem,
    FormUpdateRequest,
)
from app.services import form_service
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/forms", tags=["forms"])


@router.get("", response_model=list[FormListItem])
def list_forms(
    search: str | None = Query(default=None),
    sort: str = Query(default="updated_at", pattern="^(updated_at|created_at|title)$"),
    order: str = Query(default="desc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[FormListItem]:
    return form_service.list_forms(db, user_id=current_user.id, search=search, sort=sort, order=order)


@router.post("", response_model=FormDetailResponse, status_code=status.HTTP_201_CREATED)
def create_form(
    payload: FormCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.create_form(db, payload, user_id=current_user.id)


@router.get("/{form_id}", response_model=FormDetailResponse)
def get_form(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.get_form(db, form_id, user_id=current_user.id)


@router.patch("/{form_id}", response_model=FormDetailResponse)
def update_form(
    form_id: str,
    payload: FormUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.update_form(db, form_id, payload, user_id=current_user.id)


@router.delete("/{form_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_form(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    form_service.delete_form(db, form_id, user_id=current_user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{form_id}/duplicate", response_model=FormDetailResponse, status_code=status.HTTP_201_CREATED)
def duplicate_form(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.duplicate_form(db, form_id, user_id=current_user.id)


@router.post("/{form_id}/publish", response_model=FormDetailResponse)
def publish_form(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.publish_form(db, form_id, user_id=current_user.id)


@router.post("/{form_id}/unpublish", response_model=FormDetailResponse)
def unpublish_form(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FormDetailResponse:
    return form_service.unpublish_form(db, form_id, user_id=current_user.id)
