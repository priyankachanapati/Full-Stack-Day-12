import os
from typing import Annotated

from fastapi import Depends, FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ticket_api import errors, models, schemas
from ticket_api.database import get_session
from ticket_service.models import Status
from ticket_service.service import ALLOWED_TRANSITIONS

Db = Annotated[Session, Depends(get_session)]

app = FastAPI(title="Ticket API", version="1.0.0")
errors.register(app)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["GET", "POST", "PATCH"],
        allow_headers=["Content-Type"],
    )


def to_ticket(ticket: models.Ticket) -> schemas.Ticket:
    allowed = ALLOWED_TRANSITIONS[Status(ticket.status)]
    return schemas.Ticket.model_validate(
        {
            **{c.name: getattr(ticket, c.name) for c in models.Ticket.__table__.columns},
            "allowed_transitions": [s.value for s in Status if s in allowed],
        }
    )


def require(db: Session, model: type, item_id: int, what: str):
    item = db.get(model, item_id)
    if item is None:
        raise errors.NotFound(what, item_id)
    return item


@app.get("/health")
def health() -> schemas.Health:
    return schemas.Health(status="ok")


@app.get("/users")
def list_users(db: Db) -> list[schemas.User]:
    return db.scalars(select(models.User).order_by(models.User.id)).all()


@app.post("/users", status_code=201, responses=errors.responses(409, 422))
def create_user(data: schemas.UserCreate, db: Db) -> schemas.User:
    user = models.User(**data.model_dump())
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise errors.Conflict("A user with this email already exists.") from exc
    return user


@app.get("/tickets", responses=errors.responses(422))
def list_tickets(
    db: Db,
    status: schemas.Status | None = None,
    priority: schemas.Priority | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> schemas.TicketPage:
    query = select(models.Ticket)
    if status:
        query = query.where(models.Ticket.status == status)
    if priority:
        query = query.where(models.Ticket.priority == priority)
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    rows = db.scalars(query.order_by(models.Ticket.id.desc()).limit(limit).offset(offset))
    return schemas.TicketPage(
        items=[to_ticket(t) for t in rows], total=total, limit=limit, offset=offset
    )


@app.post("/tickets", status_code=201, responses=errors.responses(404, 422))
def create_ticket(data: schemas.TicketCreate, db: Db, response: Response) -> schemas.Ticket:
    require(db, models.User, data.requester_id, "User")
    now = models.utc_now()
    ticket = models.Ticket(**data.model_dump(), status="open", created_at=now, updated_at=now)
    db.add(ticket)
    db.commit()
    response.headers["Location"] = f"/tickets/{ticket.id}"
    return to_ticket(ticket)


@app.get("/tickets/{ticket_id}", responses=errors.responses(404, 422))
def get_ticket(ticket_id: int, db: Db) -> schemas.Ticket:
    return to_ticket(require(db, models.Ticket, ticket_id, "Ticket"))


@app.patch("/tickets/{ticket_id}", responses=errors.responses(404, 422))
def update_ticket(ticket_id: int, data: schemas.TicketUpdate, db: Db) -> schemas.Ticket:
    ticket = require(db, models.Ticket, ticket_id, "Ticket")
    for name, value in data.model_dump(exclude_unset=True).items():
        setattr(ticket, name, value)
    ticket.updated_at = models.utc_now()
    db.commit()
    return to_ticket(ticket)


@app.patch("/tickets/{ticket_id}/status", responses=errors.responses(404, 409, 422))
def update_status(ticket_id: int, data: schemas.StatusUpdate, db: Db) -> schemas.Ticket:
    ticket = require(db, models.Ticket, ticket_id, "Ticket")
    if Status(data.status) not in ALLOWED_TRANSITIONS[Status(ticket.status)]:
        raise errors.Conflict(f"Status cannot change from {ticket.status} to {data.status}.")
    ticket.status = data.status
    ticket.updated_at = models.utc_now()
    db.commit()
    return to_ticket(ticket)


@app.get("/tickets/{ticket_id}/comments", responses=errors.responses(404, 422))
def list_comments(ticket_id: int, db: Db) -> list[schemas.Comment]:
    return require(db, models.Ticket, ticket_id, "Ticket").comments


@app.post("/tickets/{ticket_id}/comments", status_code=201, responses=errors.responses(404, 422))
def create_comment(ticket_id: int, data: schemas.CommentCreate, db: Db) -> schemas.Comment:
    ticket = require(db, models.Ticket, ticket_id, "Ticket")
    require(db, models.User, data.author_id, "User")
    comment = models.Comment(ticket_id=ticket.id, **data.model_dump())
    db.add(comment)
    db.commit()
    return comment


def custom_openapi() -> dict:
    if app.openapi_schema is None:
        spec = get_openapi(title=app.title, version=app.version, routes=app.routes)
        parts = spec["components"]["schemas"]
        problem = dict(errors.PROBLEM_SCHEMA)
        parts.update(problem.pop("$defs"))
        parts["Problem"] = problem
        for unused in ("HTTPValidationError", "ValidationError"):
            parts.pop(unused, None)
        app.openapi_schema = spec
    return app.openapi_schema


app.openapi = custom_openapi
