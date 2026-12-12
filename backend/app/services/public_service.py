"""Service layer for the public respondent flow (no auth required)."""

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.constants import (
    DEFAULT_FORM_SETTINGS,
    DEFAULT_THANKYOU_SCREEN,
    DEFAULT_THEME,
    DEFAULT_WELCOME_SCREEN,
)
from app.models import Answer, Form, Response, UploadedFile
from app.schemas.form import (
    FormSettingsConfig,
    ThankYouConfig,
    ThemeConfig,
    WelcomeScreenConfig,
)
from app.schemas.public import (
    AnswerItemInput,
    PublicFormResponse,
    PublicOptionOut,
    PublicQuestionOut,
    SaveAnswersOut,
    SaveAnswersRequest,
    StartResponseOut,
    StartResponseRequest,
    SubmitResponseOut,
    SubmitResponseRequest,
)
from app.schemas.question import LogicRuleSchema
from app.services.logic import compute_visited_question_indices
from app.services.validation import (
    is_empty_value,
    validate_all_answers,
    validate_answer_for_question,
)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _check_form_open(db: Session, form: Form, settings: FormSettingsConfig) -> None:
    """Enforce close date and max response limit on public respondent operations."""
    custom_msg = (settings.closed_message or "").strip()

    if settings.closes_at is not None:
        closes_at = settings.closes_at
        if closes_at.tzinfo is None:
            closes_at = closes_at.replace(tzinfo=timezone.utc)
        if _utcnow() >= closes_at:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=custom_msg or "This form is closed and no longer accepting responses.",
            )

    if settings.max_responses is not None:
        submitted_count = (
            db.scalar(
                select(func.count(Response.id)).where(
                    Response.form_id == form.id,
                    Response.submitted_at.is_not(None),
                )
            )
            or 0
        )
        if submitted_count >= settings.max_responses:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=custom_msg or "This form has reached its maximum response limit.",
            )


def _canonical_file_answer(
    db: Session, form_id: str, question_id: str, value: dict[str, Any]
) -> dict[str, Any] | None:
    """Return file metadata from the stored upload record, or None if it does not belong here.

    The client only proves which upload it means (file_id); name, size and type come from the
    server-side record so a respondent cannot spoof them or reuse another question's file.
    """
    record = db.scalar(
        select(UploadedFile).where(
            UploadedFile.id == value.get("file_id"),
            UploadedFile.form_id == form_id,
            UploadedFile.question_id == question_id,
        )
    )
    if not record:
        return None
    return {
        "file_id": record.id,
        "filename": record.original_filename,
        "size_bytes": record.size_bytes,
        "content_type": record.content_type,
    }


def _get_published_form_or_404(db: Session, slug: str) -> Form:
    form = db.scalar(select(Form).where(Form.slug == slug))
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if form.status != "published" or not form.published_snapshot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This form is currently unavailable.",
        )
    return form


def get_public_form(db: Session, slug: str) -> PublicFormResponse:
    """Return the published snapshot for a form without incrementing view count."""
    form = _get_published_form_or_404(db, slug)
    snap = form.published_snapshot or {}
    settings = FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(snap.get("settings") or {})})
    _check_form_open(db, form, settings)

    questions = [
        PublicQuestionOut(
            id=q["id"],
            type=q["type"],
            title=q["title"],
            description=q.get("description"),
            required=bool(q.get("required", False)),
            position=int(q.get("position", idx)),
            settings=dict(q.get("settings") or {}),
            logic=[LogicRuleSchema(**r) for r in (q.get("logic") or [])],
            options=[
                PublicOptionOut(
                    id=o["id"],
                    label=o["label"],
                    position=int(o.get("position", o_idx)),
                )
                for o_idx, o in enumerate(q.get("options") or [])
            ],
        )
        for idx, q in enumerate(snap.get("questions") or [])
    ]

    return PublicFormResponse(
        id=form.id,
        slug=form.slug,
        title=snap.get("title", form.title),
        theme=ThemeConfig(**{**DEFAULT_THEME, **(snap.get("theme") or {})}),
        welcome_screen=WelcomeScreenConfig(**{**DEFAULT_WELCOME_SCREEN, **(snap.get("welcome_screen") or {})}),
        thankyou=ThankYouConfig(**{**DEFAULT_THANKYOU_SCREEN, **(snap.get("thankyou") or {})}),
        settings=settings,
        questions=questions,
    )


def record_form_view(db: Session, slug: str) -> dict[str, int]:
    """Increment views once per respondent visit (separate from GET for StrictMode safety)."""
    form = _get_published_form_or_404(db, slug)
    form.views += 1
    db.commit()
    return {"views": form.views}


def _upsert_answers_for_response(
    db: Session,
    response: Response,
    snapshot: dict[str, Any],
    items: list[AnswerItemInput],
) -> list[str]:
    questions_by_id = {q["id"]: q for q in (snapshot.get("questions") or [])}
    existing_by_qid = {ans.question_id: ans for ans in response.answers}

    field_errors: dict[str, str] = {}
    validated_updates: list[tuple[str, Any]] = []

    for item in items:
        q = questions_by_id.get(item.question_id)
        if not q:
            field_errors[item.question_id] = "Question does not belong to this published form."
            continue

        if is_empty_value(item.value):
            validated_updates.append((item.question_id, None))
            continue

        norm_val, err = validate_answer_for_question(q, item.value, enforce_required=False)
        if err:
            field_errors[item.question_id] = err
        else:
            if q["type"] == "file_upload" and isinstance(norm_val, dict):
                canonical = _canonical_file_answer(db, response.form_id, item.question_id, norm_val)
                if canonical is None:
                    field_errors[item.question_id] = "Uploaded file reference was not found."
                    continue
                norm_val = canonical
            validated_updates.append((item.question_id, norm_val))

    if field_errors:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"message": "Validation failed", "field_errors": field_errors},
        )

    saved_ids: list[str] = []
    now = _utcnow()
    for qid, val in validated_updates:
        existing = existing_by_qid.get(qid)
        if val is None:
            if existing is not None:
                db.delete(existing)
        elif existing is not None:
            existing.value = val
            existing.updated_at = now
            saved_ids.append(qid)
        else:
            ans = Answer(response_id=response.id, question_id=qid, value=val, updated_at=now)
            db.add(ans)
            saved_ids.append(qid)

    return saved_ids


def start_response(db: Session, slug: str, payload: StartResponseRequest) -> StartResponseOut:
    """Create a response session (triggered on first answer) and save initial answers."""
    form = _get_published_form_or_404(db, slug)
    snap = form.published_snapshot or {}
    settings = FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(snap.get("settings") or {})})
    _check_form_open(db, form, settings)

    response = Response(form_id=form.id, started_at=_utcnow())
    db.add(response)
    db.flush()
    response.answers = []

    saved_ids: list[str] = []
    if payload.answers:
        saved_ids = _upsert_answers_for_response(db, response, snap, payload.answers)

    db.commit()
    db.refresh(response)
    return StartResponseOut(
        response_id=response.id,
        started_at=response.started_at,
        saved_question_ids=saved_ids,
    )


def _get_open_response_or_error(db: Session, response_id: str) -> tuple[Response, Form]:
    response = db.scalar(
        select(Response)
        .options(selectinload(Response.answers))
        .where(Response.id == response_id)
    )
    if not response:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Response session not found.")
    if response.submitted_at is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This response has already been submitted and cannot be modified.",
        )

    form = db.get(Form, response.form_id)
    if not form or form.status != "published" or not form.published_snapshot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This form is no longer accepting responses.",
        )
    return response, form


def save_partial_answers(db: Session, response_id: str, payload: SaveAnswersRequest) -> SaveAnswersOut:
    """Save or update partial answers for an unsubmitted response."""
    response, form = _get_open_response_or_error(db, response_id)
    snap = form.published_snapshot or {}
    settings = FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(snap.get("settings") or {})})
    _check_form_open(db, form, settings)
    saved_ids = _upsert_answers_for_response(db, response, snap, payload.answers)
    db.commit()
    return SaveAnswersOut(response_id=response.id, saved_question_ids=saved_ids)


def submit_response(db: Session, response_id: str, payload: SubmitResponseRequest) -> SubmitResponseOut:
    """Validate all required/typed answers against published_snapshot and finalize submission."""
    response, form = _get_open_response_or_error(db, response_id)
    snap = form.published_snapshot or {}
    settings = FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(snap.get("settings") or {})})
    _check_form_open(db, form, settings)
    snap_questions = snap.get("questions") or []
    snap_qids = {q["id"] for q in snap_questions}

    merged_raw: dict[str, Any] = {ans.question_id: ans.value for ans in response.answers}
    unknown_errors: dict[str, str] = {}
    for item in payload.answers:
        if item.question_id not in snap_qids:
            unknown_errors[item.question_id] = "Question does not belong to this published form."
        else:
            merged_raw[item.question_id] = item.value

    if unknown_errors:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"message": "Validation failed", "field_errors": unknown_errors},
        )

    visited_indices = compute_visited_question_indices(snap_questions, merged_raw)
    visited_questions = [snap_questions[i] for i in visited_indices]
    normalized, field_errors = validate_all_answers(visited_questions, merged_raw)
    for q in visited_questions:
        qid = q["id"]
        if q.get("type") == "file_upload" and qid in normalized and isinstance(normalized[qid], dict):
            canonical = _canonical_file_answer(db, form.id, qid, normalized[qid])
            if canonical is None:
                field_errors[qid] = "Uploaded file reference was not found."
            else:
                normalized[qid] = canonical
    if field_errors:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"message": "Validation failed", "field_errors": field_errors},
        )

    now = _utcnow()
    existing_by_qid = {ans.question_id: ans for ans in response.answers}
    for qid in snap_qids:
        if qid in normalized:
            if qid in existing_by_qid:
                existing_by_qid[qid].value = normalized[qid]
                existing_by_qid[qid].updated_at = now
            else:
                db.add(Answer(response_id=response.id, question_id=qid, value=normalized[qid], updated_at=now))
        elif qid in existing_by_qid:
            db.delete(existing_by_qid[qid])

    response.submitted_at = now
    db.commit()
    db.refresh(response)

    thankyou = ThankYouConfig(**{**DEFAULT_THANKYOU_SCREEN, **(snap.get("thankyou") or {})})
    return SubmitResponseOut(
        response_id=response.id,
        submitted_at=response.submitted_at or now,
        thankyou=thankyou,
    )
