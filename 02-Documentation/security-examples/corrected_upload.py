"""CORRECTED MITIGATION for the AI-generated upload endpoint. Not part of the application."""

import uuid
from pathlib import Path

from fastapi import APIRouter, HTTPException, UploadFile

from ticket_api.security import CurrentUser

router = APIRouter()
UPLOAD_DIR = Path("uploads")
MAX_BYTES = 1_000_000
SIGNATURES = {".png": b"\x89PNG\r\n\x1a\n", ".pdf": b"%PDF-"}


@router.post("/upload", status_code=201)
def upload(file: UploadFile, user: CurrentUser) -> dict[str, str]:  # the token is verified
    suffix = Path(file.filename or "").suffix.lower()
    data = file.file.read(MAX_BYTES + 1)  # never keep more than the limit in memory
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "The file is too large.")
    if suffix not in SIGNATURES or not data.startswith(SIGNATURES[suffix]):
        raise HTTPException(415, "Only PNG and PDF files are accepted.")
    name = f"{uuid.uuid4()}{suffix}"
    UPLOAD_DIR.mkdir(mode=0o700, exist_ok=True)
    (UPLOAD_DIR / name).write_bytes(data)
    return {"id": name}  # no server path
