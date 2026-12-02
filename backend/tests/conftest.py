import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import create_access_token, hash_password
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models.user import User, UserRole


@pytest.fixture(scope="session")
def password_hash():
    return hash_password("StrongPassword123!")


@pytest.fixture
def db_engine():
    # TEST_DATABASE_URL must point to a disposable database: tables are reset per test.
    url = os.environ.get("TEST_DATABASE_URL", "sqlite://")
    options = {}
    if url.startswith("sqlite"):
        options = {"connect_args": {"check_same_thread": False}, "poolclass": StaticPool}
    engine = create_engine(url, **options)
    Base.metadata.create_all(engine)
    try:
        yield engine
    finally:
        Base.metadata.drop_all(engine)
        engine.dispose()


@pytest.fixture
def db(db_engine):
    with sessionmaker(bind=db_engine, expire_on_commit=False, autoflush=False)() as session:
        yield session


@pytest.fixture
def accounts(db, password_hash):
    users = [
        User(
            email="admin@example.com",
            full_name="Admin User",
            hashed_password=password_hash,
            role=UserRole.ADMIN.value,
            is_active=True,
        ),
        User(
            email="user@example.com",
            full_name="Regular User",
            hashed_password=password_hash,
            role=UserRole.USER.value,
            is_active=True,
        ),
        User(
            email="inactive@example.com",
            full_name="Inactive User",
            hashed_password=password_hash,
            role=UserRole.USER.value,
            is_active=False,
        ),
    ]
    db.add_all(users)
    db.commit()
    return {"admin": users[0], "user": users[1], "inactive": users[2]}


@pytest.fixture
def client(db):
    def override_db():
        yield db

    app.dependency_overrides[get_db] = override_db
    client = TestClient(app)
    try:
        yield client
    finally:
        client.close()
        app.dependency_overrides.clear()


@pytest.fixture
def headers(accounts):
    return {
        name: {"Authorization": f"Bearer {create_access_token(str(user.id))}"}
        for name, user in accounts.items()
    }
