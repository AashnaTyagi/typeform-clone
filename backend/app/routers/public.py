"""Public respondent flow REST endpoints (no auth required)."""

from fastapi import APIRouter, Depends, Query, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.public import (
    PublicFormResponse,
    SaveAnswersOut,
    SaveAnswersRequest,
    StartResponseOut,
    StartResponseRequest,
    SubmitResponseOut,
    SubmitResponseRequest,
    UploadedFileOut,
)
from app.services import public_service, upload_service

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/forms/{slug}", response_model=PublicFormResponse)
def get_public_form(slug: str, db: Session = Depends(get_db)) -> PublicFormResponse:
    return public_service.get_public_form(db, slug)


@router.post("/forms/{slug}/view")
def record_form_view(slug: str, db: Session = Depends(get_db)) -> dict[str, int]:
    return public_service.record_form_view(db, slug)


@router.post(
    "/forms/{slug}/responses",
    response_model=StartResponseOut,
    status_code=status.HTTP_201_CREATED,
)
def start_response(
    slug: str,
    payload: StartResponseRequest | None = None,
    db: Session = Depends(get_db),
) -> StartResponseOut:
    return public_service.start_response(db, slug, payload or StartResponseRequest())


@router.patch("/responses/{response_id}/answers", response_model=SaveAnswersOut)
def save_partial_answers(
    response_id: str,
    payload: SaveAnswersRequest,
    db: Session = Depends(get_db),
) -> SaveAnswersOut:
    return public_service.save_partial_answers(db, response_id, payload)


@router.post("/responses/{response_id}/submit", response_model=SubmitResponseOut)
def submit_response(
    response_id: str,
    payload: SubmitResponseRequest | None = None,
    db: Session = Depends(get_db),
) -> SubmitResponseOut:
    return public_service.submit_response(db, response_id, payload or SubmitResponseRequest())


@router.post(
    "/forms/{slug}/upload",
    response_model=UploadedFileOut,
    status_code=status.HTTP_201_CREATED,
)
async def upload_public_file(
    slug: str,
    request: Request,
    question_id: str = Query(...),
    db: Session = Depends(get_db),
) -> UploadedFileOut:
    body = await request.body()
    content_type = request.headers.get("content-type", "")
    return upload_service.save_public_upload(db, slug, question_id, content_type, body)
