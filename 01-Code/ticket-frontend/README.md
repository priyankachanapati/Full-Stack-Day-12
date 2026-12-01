# ticket-frontend (Day 11 lab)
React 19 + Vite + TypeScript frontend for the Day 10 ticket API.

1. Start the API from Full-Stack-Day-10 (`01-Code/ticket-api`, commit 4d4a9e8):
   `uv sync && uv run alembic upgrade head && PYTHONPATH=src uv run python -m ticket_api.seed`
   `CORS_ORIGINS=http://localhost:5173 uv run uvicorn ticket_api.main:app --app-dir src --port 8010`
2. `cp .env.example .env && npm install && npm run dev` and open http://localhost:5173

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Contract: `docs/ticket-api-openapi.json`. Rules for AI tools: `AGENTS.md`.
Sign-in is required; the token stays in memory, so a page reload signs out. The API enforces all permissions.
