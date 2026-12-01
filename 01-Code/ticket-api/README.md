# ticket-api (Day 10 lab)

    uv sync
    uv run alembic upgrade head        # creates ticket_api.db
    PYTHONPATH=src uv run python -m ticket_api.seed   # synthetic data, only into an empty database
    uv run uvicorn ticket_api.main:app --app-dir src --port 8010

Docs: http://127.0.0.1:8010/docs. Settings: `DATABASE_URL` (default `sqlite:///./ticket_api.db`), `CORS_ORIGINS` (comma-separated, default none).

    uv run pytest --cov=ticket_api --cov-report=term-missing
    uv run ruff check .

The agreed contract is `docs/openapi-spec.json`; `docs/openapi.json` is exported from the running code.
`src/ticket_service` is copied unchanged from Full-Stack-Day-09 commit 4f456fb (`docs/day09-ticket_service-4f456fb.sha256`).
There is no authentication yet (Day 12), so the client sends `requester_id` and `author_id`.
