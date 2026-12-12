"""Question management REST endpoints."""

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.form import QuestionOut
from app.schemas.question import (
    QuestionCreateRequest,
    QuestionReorderRequest,
    QuestionUpdateRequest,
)
from app.services import question_service

router = APIRouter(prefix="/api/forms/{form_id}/questions", tags=["questions"])


@router.post("", response_model=QuestionOut, status_code=status.HTTP_201_CREATED)
def create_question(
    form_id: str,
    payload: QuestionCreateRequest,
    db: Session = Depends(get_db),
) -> QuestionOut:
    return question_service.create_question(db, form_id, payload)


@router.put("/reorder", response_model=list[QuestionOut])
def reorder_questions(
    form_id: str,
    payload: QuestionReorderRequest,
    db: Session = Depends(get_db),
) -> list[QuestionOut]:
    return question_service.reorder_questions(db, form_id, payload)


@router.patch("/{question_id}", response_model=QuestionOut)
def update_question(
    form_id: str,
    question_id: str,
    payload: QuestionUpdateRequest,
    db: Session = Depends(get_db),
) -> QuestionOut:
    return question_service.update_question(db, form_id, question_id, payload)


@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    form_id: str,
    question_id: str,
    db: Session = Depends(get_db),
) -> Response:
    question_service.delete_question(db, form_id, question_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
