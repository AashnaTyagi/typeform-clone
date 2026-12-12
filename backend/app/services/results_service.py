"""Service layer for form results, summary analytics, response inspection, and CSV export."""

import csv
from datetime import datetime, timezone
import io
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Answer, Form, Question, Response
from app.schemas.results import (
    QuestionBreakdownOut,
    ResponseAnswerCellOut,
    ResponseColumnOut,
    ResponseDetailOut,
    ResponseListItemOut,
    ResponsesPageOut,
    ResultsSummaryOut,
)
from app.services.validation import format_answer_display, sanitize_csv_cell


def _ensure_utc(dt: datetime | None) -> datetime | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def _duration_seconds(started_at: datetime, submitted_at: datetime | None) -> float | None:
    if submitted_at is None:
        return None
    s = _ensure_utc(started_at)
    e = _ensure_utc(submitted_at)
    if s is None or e is None:
        return None
    return max(0.0, round((e - s).total_seconds(), 1))


def _load_form_with_questions_and_responses(
    db: Session,
    form_id: str,
    *,
    user_id: str | None = None,
) -> tuple[Form, list[Question], list[Response]]:
    form = db.scalar(
        select(Form)
        .options(selectinload(Form.questions).selectinload(Question.options))
        .where(Form.id == form_id)
    )
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if user_id is not None and form.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this form.")

    responses = list(
        db.scalars(
            select(Response)
            .options(selectinload(Response.answers))
            .where(Response.form_id == form_id)
            .order_by(Response.started_at.desc())
        )
    )
    return form, list(form.questions), responses


def _relevant_questions_ordered(
    all_questions: list[Question],
    submitted_responses: list[Response],
) -> list[Question]:
    """Return active questions in order, plus soft-deleted questions that hold submitted answers."""
    answered_qids = {
        ans.question_id
        for resp in submitted_responses
        for ans in resp.answers
    }
    active = sorted((q for q in all_questions if q.deleted_at is None), key=lambda q: q.position)
    archived = sorted(
        (q for q in all_questions if q.deleted_at is not None and q.id in answered_qids),
        key=lambda q: (q.position, q.deleted_at or datetime.min.replace(tzinfo=timezone.utc)),
    )
    return active + archived


def _option_label_map(question: Question) -> dict[str, str]:
    return {opt.id: opt.label for opt in question.options}


def _has_answer_value(val: Any) -> bool:
    if val is None:
        return False
    if isinstance(val, str):
        return val.strip() != ""
    if isinstance(val, list):
        return len(val) > 0
    return True


def get_results_summary(db: Session, form_id: str, *, user_id: str | None = None) -> ResultsSummaryOut:
    """Compute top-level KPIs and per-question analytics breakdowns."""
    form, all_questions, all_responses = _load_form_with_questions_and_responses(db, form_id, user_id=user_id)
    submitted = [r for r in all_responses if r.submitted_at is not None]

    starts = len(all_responses)
    submissions = len(submitted)
    completion_rate = round((submissions / starts) * 100.0, 1) if starts > 0 else 0.0

    durations = [
        d for d in (_duration_seconds(r.started_at, r.submitted_at) for r in submitted)
        if d is not None
    ]
    avg_time = round(sum(durations) / len(durations), 1) if durations else None

    questions = _relevant_questions_ordered(all_questions, submitted)
    answers_by_qid: dict[str, list[tuple[Answer, datetime]]] = {q.id: [] for q in questions}
    for resp in sorted(submitted, key=lambda r: r.submitted_at or r.started_at, reverse=True):
        ts = resp.submitted_at or resp.started_at
        for ans in resp.answers:
            if ans.question_id in answers_by_qid:
                answers_by_qid[ans.question_id].append((ans, ts))

    all_answered_by_qid: dict[str, set[str]] = {q.id: set() for q in questions}
    for resp in all_responses:
        for ans in resp.answers:
            if ans.question_id in all_answered_by_qid and _has_answer_value(ans.value):
                all_answered_by_qid[ans.question_id].add(resp.id)

    breakdowns: list[QuestionBreakdownOut] = []
    for idx, q in enumerate(questions):
        q_answers = answers_by_qid.get(q.id, [])
        total = len(q_answers)
        stats: dict[str, Any] = {}

        if q.type in ("multiple_choice", "dropdown"):
            counts: dict[str, int] = {opt.id: 0 for opt in sorted(q.options, key=lambda o: o.position) if opt.deleted_at is None}
            labels: dict[str, str] = _option_label_map(q)
            for ans, _ in q_answers:
                val = ans.value
                selected = val if isinstance(val, list) else [val]
                for opt_id in selected:
                    key = str(opt_id)
                    counts[key] = counts.get(key, 0) + 1
            stats = {
                "options": [
                    {
                        "option_id": opt_id,
                        "label": labels.get(opt_id, opt_id),
                        "count": count,
                        "percentage": round((count / total) * 100.0, 1) if total > 0 else 0.0,
                    }
                    for opt_id, count in counts.items()
                ]
            }

        elif q.type == "yes_no":
            yes_count = sum(1 for ans, _ in q_answers if bool(ans.value) is True)
            no_count = total - yes_count
            stats = {
                "options": [
                    {
                        "option_id": "yes",
                        "label": "Yes",
                        "count": yes_count,
                        "percentage": round((yes_count / total) * 100.0, 1) if total > 0 else 0.0,
                    },
                    {
                        "option_id": "no",
                        "label": "No",
                        "count": no_count,
                        "percentage": round((no_count / total) * 100.0, 1) if total > 0 else 0.0,
                    },
                ]
            }

        elif q.type == "rating":
            rating_max = int((q.settings or {}).get("rating_max") or 5)
            vals = [int(ans.value) for ans, _ in q_answers if isinstance(ans.value, (int, float))]
            dist = {str(score): 0 for score in range(1, rating_max + 1)}
            for v in vals:
                key = str(v)
                dist[key] = dist.get(key, 0) + 1
            stats = {
                "rating_max": rating_max,
                "average": round(sum(vals) / len(vals), 2) if vals else None,
                "distribution": [
                    {
                        "score": score,
                        "count": dist.get(str(score), 0),
                        "percentage": round((dist.get(str(score), 0) / len(vals)) * 100.0, 1) if vals else 0.0,
                    }
                    for score in range(1, rating_max + 1)
                ],
            }

        elif q.type == "number":
            nums = [float(ans.value) for ans, _ in q_answers if isinstance(ans.value, (int, float))]
            stats = {
                "min": min(nums) if nums else None,
                "max": max(nums) if nums else None,
                "average": round(sum(nums) / len(nums), 2) if nums else None,
            }

        elif q.type == "file_upload":
            latest_files = []
            for ans, ts in q_answers[:10]:
                if isinstance(ans.value, dict):
                    latest_files.append(
                        {
                            "value": str(ans.value.get("filename") or ""),
                            "file_id": ans.value.get("file_id"),
                            "size_bytes": ans.value.get("size_bytes"),
                            "submitted_at": ts.isoformat(),
                        }
                    )
                else:
                    latest_files.append({"value": str(ans.value), "submitted_at": ts.isoformat()})
            stats = {"latest_answers": latest_files}

        else:
            # short_text, long_text, email
            latest = [
                {"value": str(ans.value), "submitted_at": ts.isoformat()}
                for ans, ts in q_answers[:10]
            ]
            stats = {"latest_answers": latest}

        breakdowns.append(
            QuestionBreakdownOut(
                question_id=q.id,
                type=q.type,
                title=q.title,
                position=idx,
                deleted=q.deleted_at is not None,
                total_answers=total,
                answered_count=len(all_answered_by_qid.get(q.id, ())),
                stats=stats,
            )
        )

    return ResultsSummaryOut(
        form_id=form.id,
        form_title=form.title,
        views=form.views,
        starts=starts,
        submissions=submissions,
        completion_rate=completion_rate,
        average_time_seconds=avg_time,
        questions=breakdowns,
    )


def list_responses(
    db: Session,
    form_id: str,
    *,
    user_id: str | None = None,
    search: str | None = None,
    page: int = 1,
    page_size: int = 25,
) -> ResponsesPageOut:
    """List submitted responses with column headers and formatted display values."""
    _form, all_questions, all_responses = _load_form_with_questions_and_responses(db, form_id, user_id=user_id)
    submitted = sorted(
        (r for r in all_responses if r.submitted_at is not None),
        key=lambda r: r.submitted_at or r.started_at,
        reverse=True,
    )
    questions = _relevant_questions_ordered(all_questions, submitted)
    q_by_id = {q.id: q for q in questions}
    opt_maps = {q.id: _option_label_map(q) for q in questions}

    columns = [
        ResponseColumnOut(
            question_id=q.id,
            title=q.title,
            type=q.type,
            deleted=q.deleted_at is not None,
        )
        for q in questions
    ]

    formatted_items: list[ResponseListItemOut] = []
    search_lower = search.strip().lower() if search and search.strip() else None

    for resp in submitted:
        row_answers: dict[str, str] = {}
        for ans in resp.answers:
            q = q_by_id.get(ans.question_id)
            if not q:
                continue
            row_answers[q.id] = format_answer_display(q.type, ans.value, opt_maps[q.id])

        if search_lower:
            haystack = " ".join(row_answers.values()).lower()
            if search_lower not in haystack and search_lower not in resp.id.lower():
                continue

        formatted_items.append(
            ResponseListItemOut(
                id=resp.id,
                started_at=resp.started_at,
                submitted_at=resp.submitted_at,
                duration_seconds=_duration_seconds(resp.started_at, resp.submitted_at),
                answers=row_answers,
            )
        )

    total = len(formatted_items)
    start_idx = max(0, (page - 1) * page_size)
    paged = formatted_items[start_idx : start_idx + page_size]

    return ResponsesPageOut(
        total=total,
        page=page,
        page_size=page_size,
        columns=columns,
        items=paged,
    )


def get_response_detail(
    db: Session,
    form_id: str,
    response_id: str,
    *,
    user_id: str | None = None,
) -> ResponseDetailOut:
    """Return full question-and-answer breakdown for a single response."""
    _form, all_questions, all_responses = _load_form_with_questions_and_responses(db, form_id, user_id=user_id)
    target = next((r for r in all_responses if r.id == response_id), None)
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Response not found.")

    q_by_id = {q.id: q for q in all_questions}
    ans_by_qid = {ans.question_id: ans for ans in target.answers}

    ordered_questions = sorted(
        (q for q in all_questions if q.deleted_at is None or q.id in ans_by_qid),
        key=lambda q: (1 if q.deleted_at else 0, q.position),
    )

    cells: list[ResponseAnswerCellOut] = []
    for q in ordered_questions:
        ans = ans_by_qid.get(q.id)
        opt_map = _option_label_map(q)
        raw = ans.value if ans else None
        display = format_answer_display(q.type, raw, opt_map) if ans else ""
        cells.append(
            ResponseAnswerCellOut(
                question_id=q.id,
                question_title=q.title,
                question_type=q.type,
                raw_value=raw,
                display_value=display,
            )
        )

    return ResponseDetailOut(
        id=target.id,
        form_id=target.form_id,
        started_at=target.started_at,
        submitted_at=target.submitted_at,
        duration_seconds=_duration_seconds(target.started_at, target.submitted_at),
        answers=cells,
    )


def export_csv(db: Session, form_id: str, *, user_id: str | None = None) -> tuple[str, str]:
    """Generate formula-injection-safe CSV content and safe filename for a form's responses."""
    form, all_questions, all_responses = _load_form_with_questions_and_responses(db, form_id, user_id=user_id)
    submitted = sorted(
        (r for r in all_responses if r.submitted_at is not None),
        key=lambda r: r.submitted_at or r.started_at,
        reverse=True,
    )
    questions = _relevant_questions_ordered(all_questions, submitted)
    opt_maps = {q.id: _option_label_map(q) for q in questions}

    buffer = io.StringIO()
    writer = csv.writer(buffer)

    headers = ["Response ID", "Submitted At", "Duration (s)"] + [
        sanitize_csv_cell(q.title) for q in questions
    ]
    writer.writerow(headers)

    for resp in submitted:
        ans_by_qid = {ans.question_id: ans for ans in resp.answers}
        dur = _duration_seconds(resp.started_at, resp.submitted_at)
        row = [
            sanitize_csv_cell(resp.id),
            sanitize_csv_cell(resp.submitted_at.isoformat() if resp.submitted_at else ""),
            sanitize_csv_cell(dur if dur is not None else ""),
        ]
        for q in questions:
            ans = ans_by_qid.get(q.id)
            display = format_answer_display(q.type, ans.value, opt_maps[q.id]) if ans else ""
            row.append(sanitize_csv_cell(display))
        writer.writerow(row)

    safe_slug = form.slug or "form"
    return buffer.getvalue(), f"{safe_slug}-responses.csv"
