"""Results, analytics, and CSV export REST endpoints (authenticated per user)."""

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.schemas.results import (
    ResponseDetailOut,
    ResponsesPageOut,
    ResultsSummaryOut,
)
from app.services import results_service, upload_service
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/forms/{form_id}/results", tags=["results"])


@router.get("/summary", response_model=ResultsSummaryOut)
def get_results_summary(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ResultsSummaryOut:
    return results_service.get_results_summary(db, form_id, user_id=current_user.id)


@router.get("/responses", response_model=ResponsesPageOut)
def list_responses(
    form_id: str,
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ResponsesPageOut:
    return results_service.list_responses(
        db,
        form_id,
        user_id=current_user.id,
        search=search,
        page=page,
        page_size=page_size,
    )


@router.get("/responses/{response_id}", response_model=ResponseDetailOut)
def get_response_detail(
    form_id: str,
    response_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ResponseDetailOut:
    return results_service.get_response_detail(db, form_id, response_id, user_id=current_user.id)


@router.get("/export.csv")
def export_csv(
    form_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    csv_content, filename = results_service.export_csv(db, form_id, user_id=current_user.id)
    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/files/{file_id}")
def download_uploaded_file(
    form_id: str,
    file_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Response:
    record, data = upload_service.get_uploaded_file_for_download(
        db, form_id, file_id, user_id=current_user.id
    )
    return Response(
        content=data,
        media_type=record.content_type or "application/octet-stream",
        headers={
            "Content-Disposition": f'attachment; filename="{record.original_filename}"',
            "X-Content-Type-Options": "nosniff",
        },
    )
