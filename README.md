# Full-Stack-Day-12 – FS04 Authentication, Authorization & Secure Coding
Secured ticket application: `01-Code/ticket-api` (FastAPI) and `01-Code/ticket-frontend` (React).

    cd 01-Code/ticket-api && uv sync
    export JWT_SECRET="$(python3 -c 'import secrets; print(secrets.token_urlsafe(48))')"
    uv run alembic upgrade head
    SEED_PASSWORD='choose-12-or-more' PYTHONPATH=src uv run python -m ticket_api.seed   # asha, ben: employees; chen: agent (@example.com)
    CORS_ORIGINS=http://localhost:5173 uv run uvicorn ticket_api.main:app --app-dir src --port 8010
    cd ../ticket-frontend && cp .env.example .env && npm install && npm run dev         # http://localhost:5173

Tests: `uv run pytest` (API), `npm test` (frontend). Scans: `01-Code/scan.sh <label>`.
Documents in `02-Documentation`: concepts and OWASP, authorization matrix, AI security review, threat list, scan summary. Evidence in `03-Evidence`.
Reused code: Full-Stack-Day-10 d804355 and Full-Stack-Day-11 9f0ce5a (`02-Documentation/reused-code.sha256`).

Document: https://docs.google.com/document/d/1ny-3jggffc-f3QSweCIL7m2eJmZ2GBMC1uOLkHgKni4/edit (private)
