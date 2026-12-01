from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

from ticket_api.database import get_session, make_engine
from ticket_api.main import app

ROOT = Path(__file__).parents[1]


@pytest.fixture
def db(tmp_path: Path) -> Iterator[Session]:
    """A real SQLite file created by the migrations, separate from the development database."""
    url = f"sqlite:///{tmp_path}/test.db"
    config = Config(ROOT / "alembic.ini")
    config.set_main_option("script_location", str(ROOT / "migrations"))
    config.set_main_option("sqlalchemy.url", url)
    command.upgrade(config, "head")
    engine = make_engine(url)
    with sessionmaker(bind=engine)() as session:
        yield session
    engine.dispose()


@pytest.fixture
def client(db: Session) -> Iterator[TestClient]:
    factory = sessionmaker(bind=db.get_bind())

    def override() -> Iterator[Session]:
        with factory() as session:
            yield session

    app.dependency_overrides[get_session] = override
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def user_id(client: TestClient) -> int:
    return client.post("/users", json={"name": "Asha", "email": "asha@example.com"}).json()["id"]


@pytest.fixture
def make_ticket(client: TestClient, user_id: int):
    def make(**changes) -> dict:
        body = {"title": "Laptop", "description": "Will not start", "requester_id": user_id}
        response = client.post("/tickets", json=body | changes)
        assert response.status_code == 201, response.text
        return response.json()

    return make
