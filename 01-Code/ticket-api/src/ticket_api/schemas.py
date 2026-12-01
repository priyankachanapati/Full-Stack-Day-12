from datetime import datetime
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, SecretStr, StringConstraints, model_validator

Status = Literal["open", "in_progress", "resolved", "closed"]
Priority = Literal["low", "medium", "high"]
Role = Literal["employee", "agent"]


def _text(minimum: int, maximum: int):
    return Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=minimum, max_length=maximum)
    ]


Title = _text(3, 100)
Description = _text(1, 2000)


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Output(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class Health(BaseModel):
    status: str


class UserCreate(Input):
    name: _text(1, 100)
    email: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            to_lower=True,
            max_length=254,
            pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        ),
    ]
    password: Annotated[SecretStr, Field(min_length=12, max_length=128)]


class User(Output):
    id: int
    name: str
    email: str
    role: Role


class Token(BaseModel):
    model_config = ConfigDict(json_schema_serialization_defaults_required=True)

    access_token: str
    token_type: Literal["bearer"] = "bearer"
    expires_in: int


class TicketCreate(Input):
    title: Title
    description: Description
    priority: Priority = "medium"


class TicketUpdate(Input):
    title: Title | None = None
    description: Description | None = None
    priority: Priority | None = None

    @model_validator(mode="after")
    def check_fields(self) -> "TicketUpdate":
        if not self.model_fields_set:
            raise ValueError("Send at least one field to change")
        if any(getattr(self, name) is None for name in self.model_fields_set):
            raise ValueError("Fields cannot be null")
        return self


class StatusUpdate(Input):
    status: Status


class Ticket(Output):
    id: int
    title: str
    description: str
    status: Status
    priority: Priority
    requester_id: int
    requester_name: str
    allowed_transitions: list[Status]
    created_at: datetime
    updated_at: datetime


class TicketPage(BaseModel):
    items: list[Ticket]
    total: int
    limit: int
    offset: int


class CommentCreate(Input):
    body: _text(1, 1000)


class Comment(Output):
    id: int
    ticket_id: int
    author_id: int
    author_name: str
    body: str
    created_at: datetime


class FieldError(BaseModel):
    field: str
    message: str


class Problem(BaseModel):
    type: str
    title: str
    status: int
    detail: str
    errors: list[FieldError] = Field(default_factory=list)
