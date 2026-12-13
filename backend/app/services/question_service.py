"""Service layer for Question CRUD, soft-deletion, type replacement, and reordering."""

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.constants import QUESTION_TYPE_REGISTRY
from app.models import Answer, Form, Question, QuestionOption
from app.schemas.form import QuestionOut
from app.schemas.question import (
    LogicRuleSchema,
    QuestionCreateRequest,
    QuestionOptionInput,
    QuestionReorderRequest,
    QuestionUpdateRequest,
)
from app.services.form_service import _serialize_question
from app.services.logic import validate_logic_rules


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _touch_form(form: Form) -> None:
    form.updated_at = _utcnow()


def _get_active_question_or_404(db: Session, form_id: str, question_id: str) -> Question:
    q = db.scalar(
        select(Question)
        .options(selectinload(Question.options))
        .where(
            Question.id == question_id,
            Question.form_id == form_id,
            Question.deleted_at.is_(None),
        )
    )
    if not q:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found.")
    return q


def _sync_options(
    db: Session,
    question: Question,
    option_inputs: list[QuestionOptionInput],
    now: datetime,
) -> None:
    """Sync active options in-place, soft-deleting removed options."""
    existing_by_id = {opt.id: opt for opt in question.options if opt.deleted_at is None}
    kept_ids: set[str] = set()

    for idx, opt_in in enumerate(option_inputs):
        if opt_in.id and opt_in.id in existing_by_id:
            opt = existing_by_id[opt_in.id]
            opt.label = opt_in.label
            opt.position = idx
            kept_ids.add(opt.id)
        else:
            new_opt = QuestionOption(
                question_id=question.id,
                label=opt_in.label,
                position=idx,
            )
            db.add(new_opt)
            db.flush()
            kept_ids.add(new_opt.id)

    for opt_id, opt in existing_by_id.items():
        if opt_id not in kept_ids:
            opt.deleted_at = now


def _settings_error(message: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=message)


def _optional_number(merged: dict[str, Any], key: str, label: str) -> float | None:
    """Coerce an optional numeric setting, rejecting values that would break validation later."""
    raw = merged.get(key)
    if raw is None or (isinstance(raw, str) and raw.strip() == ""):
        merged[key] = None
        return None
    if isinstance(raw, bool):
        raise _settings_error(f"{label} must be a number.")
    try:
        num = float(raw)
    except (TypeError, ValueError) as exc:
        raise _settings_error(f"{label} must be a number.") from exc
    if num != num or num in (float("inf"), float("-inf")):
        raise _settings_error(f"{label} must be a number.")
    merged[key] = int(num) if num.is_integer() else num
    return num


def _optional_positive_int(merged: dict[str, Any], key: str, label: str, upper: int) -> None:
    raw = merged.get(key)
    if raw is None or (isinstance(raw, str) and raw.strip() == ""):
        merged[key] = None
        return
    if isinstance(raw, bool):
        raise _settings_error(f"{label} must be a whole number.")
    try:
        num = float(raw)
    except (TypeError, ValueError) as exc:
        raise _settings_error(f"{label} must be a whole number.") from exc
    if not num.is_integer() or num < 1 or num > upper:
        raise _settings_error(f"{label} must be a whole number between 1 and {upper}.")
    merged[key] = int(num)


def _normalize_settings(q_type: str, incoming: dict[str, Any] | None) -> dict[str, Any]:
    """Merge settings onto type defaults and validate the keys the respondent flow relies on."""
    defaults = dict(QUESTION_TYPE_REGISTRY[q_type]["default_settings"])
    if not incoming:
        return defaults
    merged = {**defaults, **incoming}
    if q_type == "rating":
        raw = merged.get("rating_max")
        try:
            rating_max = int(float(raw)) if raw not in (None, "") and not isinstance(raw, bool) else 5
        except (TypeError, ValueError) as exc:
            raise _settings_error("Rating scale must be a number between 3 and 10.") from exc
        merged["rating_max"] = max(3, min(10, rating_max))
    elif q_type == "number":
        min_v = _optional_number(merged, "min_value", "Minimum value")
        max_v = _optional_number(merged, "max_value", "Maximum value")
        if min_v is not None and max_v is not None and min_v > max_v:
            raise _settings_error("Minimum value cannot be greater than the maximum value.")
    elif q_type in ("short_text", "long_text"):
        _optional_positive_int(merged, "max_chars", "Max characters", 100_000)
    elif q_type == "file_upload":
        _optional_positive_int(merged, "max_file_size_mb", "Max file size (MB)", 25)
        if merged.get("max_file_size_mb") is None:
            merged["max_file_size_mb"] = 10
        exts = merged.get("allowed_extensions")
        if not isinstance(exts, list) or not all(isinstance(e, str) for e in exts):
            raise _settings_error("Allowed file types must be a list of extensions.")
    if "allow_multiple" in merged:
        merged["allow_multiple"] = bool(merged["allow_multiple"])
    return merged


def _get_owned_form_or_error(db: Session, form_id: str, user_id: str | None) -> Form:
    form = db.get(Form, form_id)
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if user_id is not None and form.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this form.")
    return form


def create_question(
    db: Session,
    form_id: str,
    payload: QuestionCreateRequest,
    *,
    user_id: str | None = None,
) -> QuestionOut:
    """Create a new question on a form, shifting positions if inserted mid-list."""
    form = _get_owned_form_or_error(db, form_id, user_id)

    active_questions = list(
        db.scalars(
            select(Question)
            .where(Question.form_id == form_id, Question.deleted_at.is_(None))
            .order_by(Question.position.asc())
        )
    )

    insert_pos = len(active_questions)
    if payload.position is not None and payload.position < len(active_questions):
        insert_pos = payload.position
        for existing in active_questions:
            if existing.position >= insert_pos:
                existing.position += 1

    meta = QUESTION_TYPE_REGISTRY[payload.type]
    question = Question(
        form_id=form_id,
        type=payload.type,
        title=payload.title or meta["default_title"],
        description=payload.description,
        required=payload.required,
        position=insert_pos,
        settings=_normalize_settings(payload.type, payload.settings),
    )
    db.add(question)
    db.flush()

    if meta["has_options"]:
        if payload.options is not None:
            for idx, opt in enumerate(payload.options):
                db.add(QuestionOption(question_id=question.id, label=opt.label, position=idx))
        else:
            for idx, label in enumerate(meta.get("default_options", [])):
                db.add(QuestionOption(question_id=question.id, label=label, position=idx))

    _touch_form(form)
    db.flush()
    if payload.logic is not None:
        all_active = list(
            db.scalars(
                select(Question)
                .where(Question.form_id == form_id, Question.deleted_at.is_(None))
                .order_by(Question.position.asc())
            )
        )
        pos_map = {q.id: q.position for q in all_active}
        question.logic = validate_logic_rules(payload.logic, question.id, pos_map)

    db.commit()
    return _serialize_question(_get_active_question_or_404(db, form_id, question.id))


def update_question(
    db: Session,
    form_id: str,
    question_id: str,
    payload: QuestionUpdateRequest,
    *,
    user_id: str | None = None,
) -> QuestionOut:
    """Update question fields, or soft-delete & replace if type changes on an answered question."""
    form = _get_owned_form_or_error(db, form_id, user_id)

    question = _get_active_question_or_404(db, form_id, question_id)
    now = _utcnow()

    type_changed = payload.type is not None and payload.type != question.type
    if type_changed:
        has_answers = (
            db.scalar(select(Answer.id).where(Answer.question_id == question.id).limit(1))
            is not None
        )
        new_type = payload.type or question.type
        new_meta = QUESTION_TYPE_REGISTRY[new_type]

        if has_answers:
            # Preserve historical answer integrity: soft-delete old question and create a new one.
            question.deleted_at = now
            for opt in question.options:
                if opt.deleted_at is None:
                    opt.deleted_at = now

            new_title = payload.title if payload.title is not None else question.title
            new_desc = payload.description if payload.description is not None else question.description
            new_req = payload.required if payload.required is not None else question.required
            new_settings = _normalize_settings(new_type, payload.settings)

            replacement = Question(
                form_id=form_id,
                type=new_type,
                title=new_title,
                description=new_desc,
                required=new_req,
                position=question.position,
                settings=new_settings,
            )
            db.add(replacement)
            db.flush()

            if new_meta["has_options"]:
                if payload.options is not None:
                    for idx, opt in enumerate(payload.options):
                        db.add(QuestionOption(question_id=replacement.id, label=opt.label, position=idx))
                else:
                    # Copy existing labels if coming from an option-based type, else use defaults
                    old_active = [o for o in question.options if o.deleted_at is None]
                    labels = [o.label for o in old_active] or list(new_meta.get("default_options", []))
                    for idx, label in enumerate(labels):
                        db.add(QuestionOption(question_id=replacement.id, label=label, position=idx))

            _touch_form(form)
            db.commit()
            loaded = _get_active_question_or_404(db, form_id, replacement.id)
            return _serialize_question(loaded, replaced_question_id=question.id)

        # No answers yet: update type in place
        question.type = new_type
        if not new_meta["has_options"]:
            for opt in question.options:
                if opt.deleted_at is None:
                    opt.deleted_at = now
        elif not any(o.deleted_at is None for o in question.options) and payload.options is None:
            for idx, label in enumerate(new_meta.get("default_options", [])):
                db.add(QuestionOption(question_id=question.id, label=label, position=idx))

        question.settings = _normalize_settings(new_type, payload.settings)

    if payload.title is not None:
        question.title = payload.title
    if "description" in payload.model_fields_set:
        question.description = payload.description
    if payload.required is not None:
        question.required = payload.required
    if payload.settings is not None and not type_changed:
        merged = {**(question.settings or {}), **payload.settings}
        question.settings = _normalize_settings(question.type, merged)
    if payload.options is not None and QUESTION_TYPE_REGISTRY[question.type]["has_options"]:
        _sync_options(db, question, payload.options, now)
    if payload.logic is not None:
        all_active = list(
            db.scalars(
                select(Question)
                .where(Question.form_id == form_id, Question.deleted_at.is_(None))
                .order_by(Question.position.asc())
            )
        )
        pos_map = {q.id: q.position for q in all_active}
        question.logic = validate_logic_rules(payload.logic, question.id, pos_map)

    _touch_form(form)
    db.flush()
    if payload.logic is not None:
        all_active = list(
            db.scalars(
                select(Question)
                .where(Question.form_id == form_id, Question.deleted_at.is_(None))
                .order_by(Question.position.asc())
            )
        )
        pos_map = {q.id: q.position for q in all_active}
        question.logic = validate_logic_rules(payload.logic, question.id, pos_map)

    db.commit()
    # The session keeps already-loaded collections after commit, so force a reload
    # of options; otherwise added or removed choices are missing from the response.
    db.expire(question, ["options"])
    return _serialize_question(_get_active_question_or_404(db, form_id, question.id))


def delete_question(
    db: Session,
    form_id: str,
    question_id: str,
    *,
    user_id: str | None = None,
) -> None:
    """Soft-delete a question and its options, then re-compact positions."""
    form = _get_owned_form_or_error(db, form_id, user_id)

    question = _get_active_question_or_404(db, form_id, question_id)
    now = _utcnow()
    question.deleted_at = now
    for opt in question.options:
        if opt.deleted_at is None:
            opt.deleted_at = now

    remaining = list(
        db.scalars(
            select(Question)
            .where(
                Question.form_id == form_id,
                Question.deleted_at.is_(None),
                Question.id != question_id,
            )
            .order_by(Question.position.asc())
        )
    )
    for idx, q in enumerate(remaining):
        q.position = idx
        if q.logic:
            q.logic = [
                rule
                for rule in q.logic
                if rule.get("target_type") != "question"
                or rule.get("target_question_id") != question_id
            ]

    _touch_form(form)
    db.commit()


def reorder_questions(
    db: Session,
    form_id: str,
    payload: QuestionReorderRequest,
    *,
    user_id: str | None = None,
) -> list[QuestionOut]:
    """Persist new question order transactionally."""
    form = _get_owned_form_or_error(db, form_id, user_id)

    active = list(
        db.scalars(
            select(Question)
            .options(selectinload(Question.options))
            .where(Question.form_id == form_id, Question.deleted_at.is_(None))
        )
    )
    active_by_id = {q.id: q for q in active}

    if len(payload.question_ids) != len(active_by_id) or set(payload.question_ids) != set(active_by_id.keys()):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="question_ids must contain every active question ID for this form exactly once.",
        )

    new_pos_map = {qid: idx for idx, qid in enumerate(payload.question_ids)}
    for qid in payload.question_ids:
        q = active_by_id[qid]
        if q.logic:
            validate_logic_rules(q.logic, qid, new_pos_map)

    for idx, qid in enumerate(payload.question_ids):
        active_by_id[qid].position = idx

    _touch_form(form)
    db.commit()

    ordered = [active_by_id[qid] for qid in payload.question_ids]
    return [_serialize_question(q) for q in ordered]