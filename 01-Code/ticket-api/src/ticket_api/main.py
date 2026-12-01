import os
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from typing import Annotated

from fastapi import Depends, FastAPI, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.utils import get_openapi
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ticket_api import errors, models, schemas, security
from ticket_api.database import get_session
from ticket_api.security import CurrentUser
from ticket_service.models import Status
from ticket_service.service import ALLOWED_TRANSITIONS

Db = Annotated[Session, Depends(get_session)]


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    security.jwt_secret()  # refuse to start without a proper signing secret
    yield


docs = os.getenv("ENABLE_DOCS") == "1"
app = FastAPI(
    title="Ticket API",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/docs" if docs else None,
    redoc_url=None,
    openapi_url="/openapi.json" if docs else None,
)
errors.register(app)

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_methods=["GET", "POST", "PATCH"],
        allow_headers=["Authorization", "Content-Type"],
    )


@app.middleware("http")
async def security_headers(request: Request, call_next) -> Response:
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    return response


def to_ticket(ticket: models.Ticket) -> schemas.Ticket:
    allowed = ALLOWED_TRANSITIONS[Status(ticket.status)]
    return schemas.Ticket.model_validate(
        {
            **{c.name: getattr(ticket, c.name) for c in models.Ticket.__table__.columns},
            "requester_name": ticket.requester.name,
            "allowed_transitions": [s.value for s in Status if s in allowed],
        }
    )


def accessible_ticket(ticket_id: int, db: Db, user: CurrentUser) -> models.Ticket:
    """The only way an endpoint gets a ticket: it exists and the user may use it."""
    ticket = db.get(models.Ticket, ticket_id)
    if ticket is None:
        raise errors.NotFound("Ticket", ticket_id)
    if not security.can_access(user, ticket):
        raise errors.Forbidden("You can only use your own tickets.")
    return ticket


AccessibleTicket = Annotated[models.Ticket, Depends(accessible_ticket)]


@app.get("/health")
def health() -> schemas.Health:
    return schemas.Health(status="ok")


@app.post("/users", status_code=201, responses=errors.responses(409, 422))
def register(data: schemas.UserCreate, db: Db) -> schemas.User:
    """Everyone registers as an employee; the client cannot choose a role."""
    user = models.User(
        name=data.name,
        email=data.email,
        password_hash=security.hasher.hash(data.password.get_secret_value()),
        role="employee",
    )
    db.add(user)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise errors.Conflict("A user with this email already exists.") from exc
    return user


@app.post("/token", responses=errors.responses(401, 422))
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: Db) -> schemas.Token:
    user = security.authenticate(db, form.username, form.password)
    if user is None:
        raise errors.Unauthenticated("Email or password is not correct.")
    return schemas.Token(
        access_token=security.create_token(user.id),
        token_type="bearer",
        expires_in=int(security.token_lifetime().total_seconds()),
    )


@app.get("/users/me", responses=errors.responses(401))
def me(user: CurrentUser) -> schemas.User:
    return user


@app.get(
    "/users",
    dependencies=[Depends(security.require_agent)],
    responses=errors.responses(401, 403),
)
def list_users(db: Db) -> list[schemas.User]:
    return db.scalars(select(models.User).order_by(models.User.id)).all()


@app.get("/tickets", responses=errors.responses(401, 422))
def list_tickets(
    db: Db,
    user: CurrentUser,
    status: schemas.Status | None = None,
    priority: schemas.Priority | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> schemas.TicketPage:
    query = select(models.Ticket)
    if user.role != "agent":
        query = query.where(models.Ticket.requester_id == user.id)
    if status:
        query = query.where(models.Ticket.status == status)
    if priority:
        query = query.where(models.Ticket.priority == priority)
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    rows = db.scalars(query.order_by(models.Ticket.id.desc()).limit(limit).offset(offset))
    return schemas.TicketPage(
        items=[to_ticket(t) for t in rows], total=total, limit=limit, offset=offset
    )


@app.post("/tickets", status_code=201, responses=errors.responses(401, 422))
def create_ticket(
    data: schemas.TicketCreate, db: Db, user: CurrentUser, response: Response
) -> schemas.Ticket:
    now = models.utc_now()
    ticket = models.Ticket(
        **data.model_dump(), requester_id=user.id, status="open", created_at=now, updated_at=now
    )
    db.add(ticket)
    db.commit()
    response.headers["Location"] = f"/tickets/{ticket.id}"
    return to_ticket(ticket)


TICKET_ERRORS = (401, 403, 404, 422)


@app.get("/tickets/{ticket_id}", responses=errors.responses(*TICKET_ERRORS))
def get_ticket(ticket: AccessibleTicket) -> schemas.Ticket:
    return to_ticket(ticket)


@app.patch("/tickets/{ticket_id}", responses=errors.responses(*TICKET_ERRORS))
def update_ticket(ticket: AccessibleTicket, data: schemas.TicketUpdate, db: Db) -> schemas.Ticket:
    for name, value in data.model_dump(exclude_unset=True).items():
        setattr(ticket, name, value)
    ticket.updated_at = models.utc_now()
    db.commit()
    return to_ticket(ticket)


@app.patch("/tickets/{ticket_id}/status", responses=errors.responses(*TICKET_ERRORS, 409))
def update_status(ticket: AccessibleTicket, data: schemas.StatusUpdate, db: Db) -> schemas.Ticket:
    if Status(data.status) not in ALLOWED_TRANSITIONS[Status(ticket.status)]:
        raise errors.Conflict(f"Status cannot change from {ticket.status} to {data.status}.")
    ticket.status = data.status
    ticket.updated_at = models.utc_now()
    db.commit()
    return to_ticket(ticket)


@app.get("/tickets/{ticket_id}/comments", responses=errors.responses(*TICKET_ERRORS))
def list_comments(ticket: AccessibleTicket) -> list[schemas.Comment]:
    return ticket.comments


@app.post(
    "/tickets/{ticket_id}/comments", status_code=201, responses=errors.responses(*TICKET_ERRORS)
)
def create_comment(
    ticket: AccessibleTicket, data: schemas.CommentCreate, db: Db, user: CurrentUser
) -> schemas.Comment:
    comment = models.Comment(ticket_id=ticket.id, author_id=user.id, body=data.body)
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
