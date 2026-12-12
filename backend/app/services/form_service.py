"""Service layer for Form CRUD, duplication, publishing, and unpublishing."""

from datetime import datetime, timezone
import re
from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.constants import (
    DEFAULT_FORM_SETTINGS,
    DEFAULT_THANKYOU_SCREEN,
    DEFAULT_THEME,
    DEFAULT_USER_DEMO_PASSWORD,
    DEFAULT_USER_EMAIL,
    DEFAULT_USER_ID,
    DEFAULT_USER_NAME,
    DEFAULT_WELCOME_SCREEN,
    QUESTION_TYPE_REGISTRY,
)
from app.models import Form, Question, QuestionOption, Response, User
from app.services.auth_service import hash_password
from app.schemas.form import (
    FormCreateRequest,
    FormDetailResponse,
    FormListItem,
    FormSettingsConfig,
    FormUpdateRequest,
    QuestionOptionOut,
    QuestionOut,
    ThankYouConfig,
    ThemeConfig,
    WelcomeScreenConfig,
)
from app.schemas.question import LogicRuleSchema
from app.services.logic import validate_logic_rules


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def ensure_default_user(db: Session) -> User:
    """Ensure the default demo creator exists and has a valid password hash."""
    user = db.get(User, DEFAULT_USER_ID)
    if not user:
        user = db.scalar(select(User).where(User.email == DEFAULT_USER_EMAIL))
    if user:
        if not user.password_hash:
            user.password_hash = hash_password(DEFAULT_USER_DEMO_PASSWORD)
            db.commit()
            db.refresh(user)
        return user
    user = User(
        id=DEFAULT_USER_ID,
        name=DEFAULT_USER_NAME,
        email=DEFAULT_USER_EMAIL,
        password_hash=hash_password(DEFAULT_USER_DEMO_PASSWORD),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def _slugify(title: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    return slug[:48] or "form"


def generate_unique_slug(db: Session, title: str) -> str:
    """Create a short, URL-safe unique slug for a form."""
    base = _slugify(title)
    candidate = f"{base}-{uuid.uuid4().hex[:6]}"
    while db.scalar(select(Form.id).where(Form.slug == candidate)) is not None:
        candidate = f"{base}-{uuid.uuid4().hex[:6]}"
    return candidate


def _get_form_or_404(db: Session, form_id: str, *, user_id: str | None = None) -> Form:
    form = db.scalar(
        select(Form)
        .options(
            selectinload(Form.questions).selectinload(Question.options),
        )
        .where(Form.id == form_id)
    )
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if user_id is not None and form.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this form.")
    return form


def _active_questions(form: Form) -> list[Question]:
    active = [q for q in form.questions if q.deleted_at is None]
    active.sort(key=lambda q: q.position)
    return active


def _serialize_question(question: Question, replaced_question_id: str | None = None) -> QuestionOut:
    active_opts = [opt for opt in question.options if opt.deleted_at is None]
    active_opts.sort(key=lambda o: o.position)
    return QuestionOut(
        id=question.id,
        form_id=question.form_id,
        type=question.type,
        title=question.title,
        description=question.description,
        required=question.required,
        position=question.position,
        settings=dict(question.settings or {}),
        logic=[LogicRuleSchema(**r) for r in (question.logic or [])],
        options=[QuestionOptionOut(id=o.id, label=o.label, position=o.position) for o in active_opts],
        replaced_question_id=replaced_question_id,
    )


def _build_snapshot(form: Form) -> dict[str, Any]:
    questions = _active_questions(form)
    serialized_questions = []
    for q in questions:
        active_opts = [opt for opt in q.options if opt.deleted_at is None]
        active_opts.sort(key=lambda o: o.position)
        serialized_questions.append(
            {
                "id": q.id,
                "type": q.type,
                "title": q.title,
                "description": q.description,
                "required": q.required,
                "position": q.position,
                "settings": dict(q.settings or {}),
                "logic": list(q.logic or []),
                "options": [
                    {"id": o.id, "label": o.label, "position": o.position}
                    for o in active_opts
                ],
            }
        )

    return {
        "id": form.id,
        "slug": form.slug,
        "title": form.title,
        "theme": {**DEFAULT_THEME, **(form.theme or {})},
        "welcome_screen": {**DEFAULT_WELCOME_SCREEN, **(form.welcome_screen or {})},
        "thankyou": {**DEFAULT_THANKYOU_SCREEN, **(form.thankyou or {})},
        "settings": {**DEFAULT_FORM_SETTINGS, **(form.settings or {})},
        "questions": serialized_questions,
    }


def _to_detail_response(form: Form) -> FormDetailResponse:
    current_snapshot = _build_snapshot(form)
    has_unpublished = (
        form.status == "published"
        and form.published_snapshot is not None
        and current_snapshot != form.published_snapshot
    )
    return FormDetailResponse(
        id=form.id,
        user_id=form.user_id,
        title=form.title,
        slug=form.slug,
        status=form.status,  # type: ignore[arg-type]
        theme=ThemeConfig(**{**DEFAULT_THEME, **(form.theme or {})}),
        welcome_screen=WelcomeScreenConfig(**{**DEFAULT_WELCOME_SCREEN, **(form.welcome_screen or {})}),
        thankyou=ThankYouConfig(**{**DEFAULT_THANKYOU_SCREEN, **(form.thankyou or {})}),
        settings=FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(form.settings or {})}),
        views=form.views,
        created_at=form.created_at,
        updated_at=form.updated_at,
        published_at=form.published_at,
        has_unpublished_changes=has_unpublished,
        questions=[_serialize_question(q) for q in _active_questions(form)],
    )


def list_forms(
    db: Session,
    *,
    user_id: str | None = None,
    search: str | None = None,
    sort: str = "updated_at",
    order: str = "desc",
) -> list[FormListItem]:
    """List forms owned by the signed-in user with counts, search, and sort."""
    owner_id = user_id if user_id is not None else ensure_default_user(db).id
    stmt = select(Form).where(Form.user_id == owner_id)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        stmt = stmt.where(Form.title.ilike(pattern))

    sort_col_map = {
        "updated_at": Form.updated_at,
        "created_at": Form.created_at,
        "title": Form.title,
    }
    sort_col = sort_col_map.get(sort, Form.updated_at)
    stmt = stmt.order_by(sort_col.asc() if order == "asc" else sort_col.desc())

    forms = list(db.scalars(stmt))
    if not forms:
        return []

    form_ids = [f.id for f in forms]

    # Count active questions per form
    q_counts_rows = db.execute(
        select(Question.form_id, func.count(Question.id))
        .where(Question.form_id.in_(form_ids), Question.deleted_at.is_(None))
        .group_by(Question.form_id)
    ).all()
    q_counts = {row[0]: int(row[1]) for row in q_counts_rows}

    # Count starts and completed submissions per form
    start_rows = db.execute(
        select(Response.form_id, func.count(Response.id))
        .where(Response.form_id.in_(form_ids))
        .group_by(Response.form_id)
    ).all()
    starts_map = {row[0]: int(row[1]) for row in start_rows}

    sub_rows = db.execute(
        select(Response.form_id, func.count(Response.id))
        .where(Response.form_id.in_(form_ids), Response.submitted_at.is_not(None))
        .group_by(Response.form_id)
    ).all()
    subs_map = {row[0]: int(row[1]) for row in sub_rows}

    items: list[FormListItem] = []
    for form in forms:
        starts = starts_map.get(form.id, 0)
        subs = subs_map.get(form.id, 0)
        rate = round((subs / starts) * 100.0, 1) if starts > 0 else 0.0
        items.append(
            FormListItem(
                id=form.id,
                title=form.title,
                slug=form.slug,
                status=form.status,  # type: ignore[arg-type]
                views=form.views,
                response_count=subs,
                start_count=starts,
                completion_rate=rate,
                question_count=q_counts.get(form.id, 0),
                created_at=form.created_at,
                updated_at=form.updated_at,
                published_at=form.published_at,
            )
        )
    return items


def create_form(db: Session, payload: FormCreateRequest, *, user_id: str | None = None) -> FormDetailResponse:
    """Create a new draft form with one starter question."""
    owner_id = user_id if user_id is not None else ensure_default_user(db).id
    form = Form(
        user_id=owner_id,
        title=payload.title,
        slug=generate_unique_slug(db, payload.title),
        status="draft",
        theme=dict(DEFAULT_THEME),
        welcome_screen=dict(DEFAULT_WELCOME_SCREEN),
        thankyou=dict(DEFAULT_THANKYOU_SCREEN),
        settings=dict(DEFAULT_FORM_SETTINGS),
    )
    db.add(form)
    db.flush()

    starter_type = payload.starter_type if payload.starter_type in QUESTION_TYPE_REGISTRY else "short_text"
    meta = QUESTION_TYPE_REGISTRY[starter_type]
    starter_q = Question(
        form_id=form.id,
        type=starter_type,
        title=meta["default_title"],
        description=None,
        required=False,
        position=0,
        settings=dict(meta["default_settings"]),
    )
    db.add(starter_q)
    db.flush()

    for idx, label in enumerate(meta.get("default_options", [])):
        db.add(QuestionOption(question_id=starter_q.id, label=label, position=idx))

    db.commit()
    return _to_detail_response(_get_form_or_404(db, form.id))


def get_form(db: Session, form_id: str, *, user_id: str | None = None) -> FormDetailResponse:
    """Return full form definition for builder/editor."""
    return _to_detail_response(_get_form_or_404(db, form_id, user_id=user_id))


def update_form(
    db: Session,
    form_id: str,
    payload: FormUpdateRequest,
    *,
    user_id: str | None = None,
) -> FormDetailResponse:
    """Update form metadata, slug, theme, welcome screen, thank-you screen, or settings."""
    form = _get_form_or_404(db, form_id, user_id=user_id)

    if payload.title is not None:
        form.title = payload.title
    if payload.slug is not None and payload.slug != form.slug:
        conflict = db.scalar(select(Form.id).where(Form.slug == payload.slug, Form.id != form.id))
        if conflict is not None:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="This form URL slug is already in use.")
        form.slug = payload.slug
    if payload.theme is not None:
        form.theme = payload.theme.model_dump()
    if payload.welcome_screen is not None:
        form.welcome_screen = payload.welcome_screen.model_dump()
    if payload.thankyou is not None:
        form.thankyou = payload.thankyou.model_dump()
    if payload.settings is not None:
        form.settings = payload.settings.model_dump(mode="json")

    form.updated_at = _utcnow()
    db.commit()
    return _to_detail_response(_get_form_or_404(db, form.id))


def delete_form(db: Session, form_id: str, *, user_id: str | None = None) -> None:
    """Delete a form and all its responses/answers/questions safely.

    Because answers.question_id uses ON DELETE NO ACTION, deleting responses first
    cascades answers away cleanly before the form's questions are removed.
    """
    form = db.get(Form, form_id)
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if user_id is not None and form.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this form.")

    responses = list(db.scalars(select(Response).where(Response.form_id == form_id)))
    for resp in responses:
        db.delete(resp)
    db.flush()

    db.delete(form)
    db.commit()


def duplicate_form(db: Session, form_id: str, *, user_id: str | None = None) -> FormDetailResponse:
    """Duplicate an existing form and its active questions/options into a new draft."""
    source = _get_form_or_404(db, form_id, user_id=user_id)
    copy_title = f"{source.title} (Copy)"[:255]

    new_form = Form(
        user_id=source.user_id,
        title=copy_title,
        slug=generate_unique_slug(db, copy_title),
        status="draft",
        theme=dict(source.theme or DEFAULT_THEME),
        welcome_screen=dict(source.welcome_screen or DEFAULT_WELCOME_SCREEN),
        thankyou=dict(source.thankyou or DEFAULT_THANKYOU_SCREEN),
        settings=dict(source.settings or DEFAULT_FORM_SETTINGS),
    )
    db.add(new_form)
    db.flush()

    copied_pairs: list[tuple[Question, Question]] = []
    id_remap: dict[str, str] = {}
    for idx, q in enumerate(_active_questions(source)):
        new_q = Question(
            form_id=new_form.id,
            type=q.type,
            title=q.title,
            description=q.description,
            required=q.required,
            position=idx,
            settings=dict(q.settings or {}),
            logic=[],
        )
        db.add(new_q)
        db.flush()
        id_remap[q.id] = new_q.id
        copied_pairs.append((q, new_q))

        active_opts = [o for o in q.options if o.deleted_at is None]
        active_opts.sort(key=lambda o: o.position)
        for opt_idx, opt in enumerate(active_opts):
            db.add(QuestionOption(question_id=new_q.id, label=opt.label, position=opt_idx))

    for src_q, dst_q in copied_pairs:
        remapped_logic: list[dict[str, Any]] = []
        for rule in src_q.logic or []:
            if rule.get("target_type") == "question":
                mapped_target = id_remap.get(str(rule.get("target_question_id") or ""))
                if mapped_target:
                    remapped_logic.append({**rule, "target_question_id": mapped_target})
            else:
                remapped_logic.append(dict(rule))
        dst_q.logic = remapped_logic

    db.commit()
    return _to_detail_response(_get_form_or_404(db, new_form.id))


def publish_form(db: Session, form_id: str, *, user_id: str | None = None) -> FormDetailResponse:
    """Capture an immutable published_snapshot and mark the form published."""
    form = _get_form_or_404(db, form_id, user_id=user_id)
    active = _active_questions(form)
    if not active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Add at least one question before publishing.",
        )

    for idx, q in enumerate(active, start=1):
        if QUESTION_TYPE_REGISTRY.get(q.type, {}).get("has_options") and not any(
            opt.deleted_at is None for opt in q.options
        ):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Question {idx} needs at least one choice before publishing.",
            )

    pos_map = {q.id: q.position for q in active}
    for q in active:
        if q.logic:
            validate_logic_rules(q.logic, q.id, pos_map)

    now = _utcnow()
    form.published_snapshot = _build_snapshot(form)
    form.status = "published"
    form.published_at = now
    form.updated_at = now
    db.commit()
    return _to_detail_response(_get_form_or_404(db, form.id))


def unpublish_form(db: Session, form_id: str, *, user_id: str | None = None) -> FormDetailResponse:
    """Revert form status to draft so public links stop accepting responses."""
    form = _get_form_or_404(db, form_id, user_id=user_id)
    form.status = "draft"
    form.updated_at = _utcnow()
    db.commit()
    return _to_detail_response(_get_form_or_404(db, form.id))
