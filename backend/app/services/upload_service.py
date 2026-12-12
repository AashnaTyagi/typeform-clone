"""Service layer for public file uploads and authenticated results file downloads."""

from email.parser import BytesParser
from email.policy import default as email_default_policy
from pathlib import Path
import re
from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.constants import DEFAULT_FORM_SETTINGS
from app.models import Form, UploadedFile
from app.schemas.form import FormSettingsConfig
from app.schemas.public import UploadedFileOut
from app.services.public_service import _check_form_open, _get_published_form_or_404

DEFAULT_ALLOWED_EXTENSIONS = ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"]
MAX_FILE_SIZE_MB_CAP = 25


def sanitize_filename(raw_name: str | None) -> str:
    """Produce a safe basename without directory traversal or control characters."""
    name = (raw_name or "").replace("\\", "/").split("/")[-1].strip()
    name = re.sub(r"[^A-Za-z0-9._-]+", "_", name)
    name = name.lstrip("._")
    if not name:
        return "upload"
    if len(name) > 120:
        suffix = Path(name).suffix[:16]
        stem = Path(name).stem[: 120 - len(suffix)] or "upload"
        return f"{stem}{suffix}"
    return name


def parse_multipart_file(content_type: str, body: bytes) -> tuple[str, str, bytes]:
    """Parse a single uploaded file from a multipart/form-data HTTP request body."""
    if not content_type or "multipart/form-data" not in content_type.lower():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expected multipart/form-data upload.",
        )

    header_block = f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode("latin-1")
    message = BytesParser(policy=email_default_policy).parsebytes(header_block + body)
    if not message.is_multipart():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid multipart upload payload.",
        )

    for part in message.iter_parts():
        filename = part.get_filename()
        param_name = part.get_param("name", header="content-disposition")
        if filename or param_name == "file":
            payload = part.get_payload(decode=True)
            if payload is None:
                raw_payload = part.get_payload()
                payload = raw_payload.encode("utf-8") if isinstance(raw_payload, str) else b""
            part_ct = part.get_content_type() or "application/octet-stream"
            return filename or "upload", part_ct, payload

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="No file field found in multipart payload.",
    )


def _normalize_allowed_extensions(raw_exts: Any) -> list[str]:
    if not isinstance(raw_exts, list):
        return list(DEFAULT_ALLOWED_EXTENSIONS)
    cleaned: list[str] = []
    for item in raw_exts:
        ext = str(item).strip().lower().lstrip(".")
        if ext and re.fullmatch(r"[a-z0-9]{1,12}", ext):
            cleaned.append(ext)
    return cleaned or list(DEFAULT_ALLOWED_EXTENSIONS)


def save_public_upload(
    db: Session,
    slug: str,
    question_id: str,
    content_type: str,
    body: bytes,
) -> UploadedFileOut:
    """Validate and store a respondent file upload for a published file_upload question."""
    form = _get_published_form_or_404(db, slug)
    snap = form.published_snapshot or {}
    settings_cfg = FormSettingsConfig(**{**DEFAULT_FORM_SETTINGS, **(snap.get("settings") or {})})
    _check_form_open(db, form, settings_cfg)

    questions = snap.get("questions") or []
    question = next((q for q in questions if q.get("id") == question_id), None)
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found on this published form.",
        )
    if question.get("type") != "file_upload":
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Target question is not a file upload question.",
        )

    q_settings = question.get("settings") or {}
    max_mb = max(1, min(MAX_FILE_SIZE_MB_CAP, int(q_settings.get("max_file_size_mb") or 10)))
    max_bytes = max_mb * 1024 * 1024
    allowed_exts = _normalize_allowed_extensions(q_settings.get("allowed_extensions"))

    raw_filename, file_ct, file_bytes = parse_multipart_file(content_type, body)
    if len(file_bytes) == 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file cannot be empty.",
        )
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"File exceeds the {max_mb} MB size limit.",
        )

    safe_name = sanitize_filename(raw_filename)
    ext = Path(safe_name).suffix.lstrip(".").lower()
    if not ext or ext not in allowed_exts:
        allowed_str = ", ".join(f".{e}" for e in allowed_exts)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"File type '.{ext or 'unknown'}' is not allowed. Allowed: {allowed_str}",
        )

    file_id = str(uuid.uuid4())
    stored_filename = f"{file_id}_{safe_name}"
    base_dir = Path(get_settings().upload_dir).resolve()
    form_dir = (base_dir / sanitize_filename(form.id)).resolve()
    if not form_dir.is_relative_to(base_dir):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid upload path.")
    form_dir.mkdir(parents=True, exist_ok=True)

    target_path = (form_dir / stored_filename).resolve()
    if not target_path.is_relative_to(form_dir):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid file path.")
    target_path.write_bytes(file_bytes)

    record = UploadedFile(
        id=file_id,
        form_id=form.id,
        question_id=question_id,
        original_filename=safe_name,
        stored_filename=stored_filename,
        content_type=file_ct[:120],
        size_bytes=len(file_bytes),
    )
    db.add(record)
    db.commit()

    return UploadedFileOut(
        file_id=record.id,
        filename=record.original_filename,
        size_bytes=record.size_bytes,
        content_type=record.content_type,
    )


def get_uploaded_file_for_download(
    db: Session,
    form_id: str,
    file_id: str,
    *,
    user_id: str | None = None,
) -> tuple[UploadedFile, bytes]:
    """Verify form ownership and return stored file bytes for download."""
    form = db.get(Form, form_id)
    if not form:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Form not found.")
    if user_id is not None and form.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You do not have access to this form.")

    record = db.scalar(
        select(UploadedFile).where(UploadedFile.id == file_id, UploadedFile.form_id == form_id)
    )
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found.")

    base_dir = Path(get_settings().upload_dir).resolve()
    form_dir = (base_dir / sanitize_filename(form.id)).resolve()
    target_path = (form_dir / record.stored_filename).resolve()
    if not target_path.is_relative_to(form_dir) or not target_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Uploaded file missing from storage.")

    return record, target_path.read_bytes()
