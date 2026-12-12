"""Shared validation, normalization, and formatting for all 8 question types."""

from typing import Any

from email_validator import EmailNotValidError, validate_email

from app.constants import QUESTION_TYPE_REGISTRY


def is_empty_value(value: Any) -> bool:
    """Return True if an answer value should be treated as unanswered."""
    if value is None:
        return True
    if isinstance(value, str) and value.strip() == "":
        return True
    if isinstance(value, list) and len(value) == 0:
        return True
    return False


def validate_answer_for_question(
    question: dict[str, Any],
    raw_value: Any,
    *,
    enforce_required: bool = True,
) -> tuple[Any, str | None]:
    """Validate and normalize a single answer against a snapshot question dict.

    Returns (normalized_value, error_message).
    """
    q_type = question["type"]
    required = bool(question.get("required", False))
    settings = question.get("settings") or {}

    if is_empty_value(raw_value):
        if enforce_required and required:
            return None, "This field is required."
        return None, None

    if q_type in ("short_text", "long_text"):
        if not isinstance(raw_value, str):
            return None, "Answer must be text."
        text = raw_value.strip() if q_type == "short_text" else raw_value.rstrip()
        if not text:
            if enforce_required and required:
                return None, "This field is required."
            return None, None
        max_chars = settings.get("max_chars")
        if isinstance(max_chars, int) and max_chars > 0 and len(text) > max_chars:
            return None, f"Please keep your answer under {max_chars} characters."
        return text, None

    if q_type == "email":
        if not isinstance(raw_value, str):
            return None, "Please enter a valid email address."
        candidate = raw_value.strip()
        try:
            info = validate_email(candidate, check_deliverability=False)
            return info.normalized, None
        except EmailNotValidError:
            return None, "Please enter a valid email address."

    if q_type == "number":
        if isinstance(raw_value, bool):
            return None, "Please enter a valid number."
        try:
            num = float(raw_value) if not isinstance(raw_value, (int, float)) else float(raw_value)
        except (TypeError, ValueError):
            return None, "Please enter a valid number."
        if num != num or num in (float("inf"), float("-inf")):
            return None, "Please enter a valid number."

        min_val = settings.get("min_value")
        max_val = settings.get("max_value")
        if min_val is not None and num < float(min_val):
            return None, f"Value must be at least {min_val}."
        if max_val is not None and num > float(max_val):
            return None, f"Value must be at most {max_val}."

        if num.is_integer():
            return int(num), None
        return num, None

    if q_type == "yes_no":
        if isinstance(raw_value, bool):
            return raw_value, None
        if isinstance(raw_value, str):
            lowered = raw_value.strip().lower()
            if lowered in ("yes", "true", "y", "1"):
                return True, None
            if lowered in ("no", "false", "n", "0"):
                return False, None
        return None, "Please select Yes or No."

    if q_type == "rating":
        if isinstance(raw_value, bool):
            return None, "Please select a valid rating."
        try:
            rating_val = int(raw_value)
        except (TypeError, ValueError):
            return None, "Please select a valid rating."
        if isinstance(raw_value, float) and not raw_value.is_integer():
            return None, "Rating must be a whole number."
        rating_max = int(settings.get("rating_max") or 5)
        if rating_val < 1 or rating_val > rating_max:
            return None, f"Rating must be between 1 and {rating_max}."
        return rating_val, None

    if q_type == "multiple_choice":
        valid_option_ids = {opt["id"] for opt in (question.get("options") or [])}
        allow_multiple = bool(settings.get("allow_multiple", False))
        if allow_multiple:
            if isinstance(raw_value, str):
                selected = [raw_value]
            elif isinstance(raw_value, list):
                selected = [str(item) for item in raw_value if item is not None]
            else:
                return None, "Invalid selection."
            # Deduplicate preserving order
            deduped = list(dict.fromkeys(selected))
            if not deduped:
                if enforce_required and required:
                    return None, "Please select at least one option."
                return None, None
            for opt_id in deduped:
                if opt_id not in valid_option_ids:
                    return None, "Selected option does not belong to this question."
            return deduped, None
        else:
            if isinstance(raw_value, list):
                if len(raw_value) != 1:
                    return None, "Please select a single option."
                chosen = str(raw_value[0])
            elif isinstance(raw_value, str):
                chosen = raw_value
            else:
                return None, "Please select a valid option."
            if chosen not in valid_option_ids:
                return None, "Selected option does not belong to this question."
            return chosen, None

    if q_type == "dropdown":
        valid_option_ids = {opt["id"] for opt in (question.get("options") or [])}
        if not isinstance(raw_value, str) or raw_value not in valid_option_ids:
            return None, "Selected option does not belong to this question."
        return raw_value, None

    if q_type == "file_upload":
        if not isinstance(raw_value, dict):
            return None, "Please upload a valid file."
        file_id = str(raw_value.get("file_id") or "").strip()
        filename = str(raw_value.get("filename") or "").strip()
        if not file_id or not filename:
            return None, "Please upload a valid file."
        size_bytes = int(raw_value.get("size_bytes") or 0)
        content_type = str(raw_value.get("content_type") or "application/octet-stream")
        return {
            "file_id": file_id,
            "filename": filename,
            "size_bytes": size_bytes,
            "content_type": content_type,
        }, None

    if q_type not in QUESTION_TYPE_REGISTRY:
        return None, f"Unsupported question type: {q_type}"

    return raw_value, None


def validate_all_answers(
    snapshot_questions: list[dict[str, Any]],
    answers_by_qid: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, str]]:
    """Validate an entire submission against ordered snapshot questions."""
    normalized: dict[str, Any] = {}
    field_errors: dict[str, str] = {}

    for question in snapshot_questions:
        qid = question["id"]
        raw = answers_by_qid.get(qid)
        value, error = validate_answer_for_question(question, raw, enforce_required=True)
        if error:
            field_errors[qid] = error
        elif value is not None:
            normalized[qid] = value

    return normalized, field_errors


def format_answer_display(
    q_type: str,
    value: Any,
    option_labels: dict[str, str],
) -> str:
    """Format a stored answer JSON value into a readable string."""
    if value is None:
        return ""
    if q_type == "yes_no":
        return "Yes" if bool(value) else "No"
    if q_type == "multiple_choice":
        if isinstance(value, list):
            return ", ".join(option_labels.get(str(item), str(item)) for item in value)
        return option_labels.get(str(value), str(value))
    if q_type == "dropdown":
        return option_labels.get(str(value), str(value))
    if q_type == "file_upload":
        if isinstance(value, dict):
            return str(value.get("filename") or "")
        return str(value)
    return str(value)


def sanitize_csv_cell(value: Any) -> str:
    """Prevent CSV/spreadsheet formula injection by prefixing risky leading characters."""
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text
