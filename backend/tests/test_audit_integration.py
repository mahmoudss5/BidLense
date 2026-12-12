from types import SimpleNamespace

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.orm import sessionmaker

from app.api.routes import admin as admin_routes
from app.core.security import verify_password
from app.main import app
from app.models.auditLog import AuditLog
from app.models.Constants.actionResault import ActionResult
from app.models.Constants.actionTypes import ActionType
from app.models.user import User
from app.repositories.audit_logRepository import AuditLogRepository
from app.repositories.user_repository import UserRepository
from app.services.AuditLogservice import AuditLogService
from app.services.user_service import UserService


def logs(db):
    return db.query(AuditLog).order_by(AuditLog.id).all()


@pytest.mark.parametrize(
    "email,password,expected_status,actor,result",
    [
        (" ADMIN@EXAMPLE.COM ", "StrongPassword123!", 200, "admin", "success"),
        ("user@example.com", "wrong-password", 401, "user", "failure"),
        ("missing@example.com", "wrong-password", 401, None, "failure"),
        ("inactive@example.com", "StrongPassword123!", 403, "inactive", "failure"),
    ],
)
def test_login_is_audited(
    client, db, accounts, email, password, expected_status, actor, result
):
    response = client.post(
        "/api/v1/auth/login", data={"username": email, "password": password}
    )
    assert response.status_code == expected_status
    if expected_status == 401:
        assert response.headers["www-authenticate"] == "Bearer"
    recorded = logs(db)
    assert len(recorded) == 1
    assert recorded[0].user_id == (accounts[actor].id if actor else None)
    assert recorded[0].action == "login"
    assert recorded[0].result == result
    assert recorded[0].timestamp is not None


def test_admin_user_lifecycle_records_the_actor(client, db, accounts, headers):
    response = client.post(
        "/api/v1/admin/users",
        headers=headers["admin"],
        json={
            "email": "new@example.com",
            "full_name": "New User",
            "password": "StrongPassword123!",
        },
    )
    assert response.status_code == 201
    user_id = response.json()["id"]
    assert "hashed_password" not in response.json()
    assert db.get(User, user_id) is not None

    response = client.patch(
        f"/api/v1/admin/users/{user_id}",
        headers=headers["admin"],
        json={"full_name": "Changed User", "role": "admin", "is_active": False},
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Changed User"
    assert response.json()["role"] == "admin"
    assert response.json()["is_active"] is False

    response = client.delete(f"/api/v1/admin/users/{user_id}", headers=headers["admin"])
    assert response.status_code == 204
    assert db.get(User, user_id) is None
    recorded = logs(db)
    assert [log.action for log in recorded] == ["add_user", "update_user", "delete_user"]
    assert all(log.user_id == accounts["admin"].id for log in recorded)
    assert all(log.result == "success" for log in recorded)


def test_self_update_and_password_are_audited(client, db, accounts, headers):
    response = client.patch(
        "/api/v1/users/me",
        headers=headers["user"],
        json={
            "full_name": "Updated Name",
            "old_password": "StrongPassword123!",
            "password": "UpdatedPassword123!",
        },
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Name"
    assert verify_password("UpdatedPassword123!", accounts["user"].hashed_password)
    recorded = logs(db)
    assert len(recorded) == 1
    assert recorded[0].user_id == accounts["user"].id
    assert recorded[0].action == "update_user"
    assert recorded[0].result == "success"
    history = client.get("/api/v1/audit/", headers=headers["admin"]).json()
    assert set(history[0]) == {
        "id", "user_id", "email", "full_name", "action", "result", "timestamp", "user_added_by"
    }
    assert "UpdatedPassword123!" not in str(history)


@pytest.mark.parametrize(
    "method,path,payload,actor,expected_status,action",
    [
        ("post", "/api/v1/admin/users", {"email": "user@example.com", "full_name": "Duplicate", "password": "StrongPassword123!"}, "admin", 409, "add_user"),
        ("patch", "/api/v1/admin/users/99999", {"full_name": "Missing User"}, "admin", 404, "update_user"),
        ("patch", "/api/v1/admin/users/{user}", {"email": "admin@example.com"}, "admin", 409, "update_user"),
        ("patch", "/api/v1/admin/users/{admin}", {"role": "user"}, "admin", 400, "update_user"),
        ("patch", "/api/v1/admin/users/{admin}", {"is_active": False}, "admin", 400, "update_user"),
        ("patch", "/api/v1/admin/users/{user}", {}, "admin", 400, "update_user"),
        ("delete", "/api/v1/admin/users/{admin}", None, "admin", 400, "delete_user"),
        ("delete", "/api/v1/admin/users/99999", None, "admin", 404, "delete_user"),
        ("patch", "/api/v1/users/me", {}, "user", 400, "update_user"),
    ],
)
def test_rejected_operations_keep_failure_history(
    client, db, accounts, headers, method, path, payload, actor, expected_status, action
):
    path = path.format(**{name: user.id for name, user in accounts.items()})
    kwargs = {"headers": headers[actor]}
    if payload is not None:
        kwargs["json"] = payload
    response = client.request(method, path, **kwargs)
    assert response.status_code == expected_status
    recorded = logs(db)
    assert len(recorded) == 1
    assert recorded[0].user_id == accounts[actor].id
    assert recorded[0].action == action
    assert recorded[0].result == "failure"
    assert db.query(User).count() == 3
    assert accounts["admin"].role == "admin"
    assert accounts["admin"].is_active is True
    assert accounts["user"].email == "user@example.com"


@pytest.mark.parametrize("actor,status_code", [(None, 401), ("user", 403), ("inactive", 403)])
@pytest.mark.parametrize(
    "path",
    ["/api/v1/audit/", "/api/v1/audit/user/1", "/api/v1/audit/username/admin@example.com", "/api/v1/audit/action/login", "/api/v1/audit/result/success"],
)
def test_every_audit_route_requires_active_admin(client, headers, actor, status_code, path):
    response = client.get(path, headers=headers[actor] if actor else {})
    assert response.status_code == status_code


def test_audit_filters_pagination_and_response_serialization(client, db, accounts, headers):
    repository = AuditLogRepository(db)
    first = repository.create(accounts["admin"].id, ActionType.Login)
    second = repository.create(accounts["user"].id, ActionType.Login, ActionResult.FAILURE)
    third = repository.create(accounts["admin"].id, ActionType.Update_user)
    unknown = repository.create(None, ActionType.Login, ActionResult.FAILURE)
    # Tie timestamps to verify stable ID ordering across pages.
    for log in [second, third, unknown]:
        log.timestamp = first.timestamp
    db.commit()
    auth = headers["admin"]

    response = client.get("/api/v1/audit/", headers=auth)
    assert response.status_code == 200
    assert [log["id"] for log in response.json()] == [unknown.id, third.id, second.id, first.id]
    assert response.json()[0]["user_id"] is None
    response = client.get("/api/v1/audit/?skip=1&limit=2", headers=auth)
    assert [log["id"] for log in response.json()] == [third.id, second.id]
    response = client.get(
        "/api/v1/audit/",
        headers=auth,
        params={"user_id": accounts["admin"].id, "action": "login", "result": "success"},
    )
    assert [log["id"] for log in response.json()] == [first.id]
    for path, ids in [
        (f"/user/{accounts['admin'].id}", [third.id, first.id]),
        ("/username/ADMIN@EXAMPLE.COM", [third.id, first.id]),
        ("/username/missing@example.com", []),
        ("/action/login", [unknown.id, second.id, first.id]),
        ("/result/failure", [unknown.id, second.id]),
    ]:
        response = client.get(f"/api/v1/audit{path}", headers=auth)
        assert response.status_code == 200
        assert [log["id"] for log in response.json()] == ids


def test_audit_actor_and_creator_metadata_are_distinct(client, db, accounts, headers):
    accounts["user"].added_by = accounts["admin"].id
    repository = AuditLogRepository(db)
    repository.create(accounts["user"].id, ActionType.Login)
    repository.create(accounts["admin"].id, ActionType.Login)
    db.commit()
    response = client.get("/api/v1/audit/", headers=headers["admin"])
    assert response.status_code == 200
    by_actor = {record["user_id"]: record for record in response.json()}
    assert by_actor[accounts["user"].id]["full_name"] == "Regular User"
    assert by_actor[accounts["user"].id]["email"] == "user@example.com"
    assert by_actor[accounts["user"].id]["user_added_by"] == "Admin User"
    assert by_actor[accounts["admin"].id]["user_added_by"] is None


@pytest.mark.parametrize(
    "suffix",
    ["?skip=-1", "?limit=0", "?limit=101", "?action=invalid", "?result=invalid", "?user_id=0", "action/invalid", "result/invalid"],
)
def test_audit_filters_validate_input(client, headers, suffix):
    assert client.get(f"/api/v1/audit/{suffix}", headers=headers["admin"]).status_code == 422


def test_history_survives_actor_deletion(client, db, accounts, headers):
    actor_id = accounts["user"].id
    AuditLogRepository(db).create(actor_id, ActionType.Login)
    db.commit()
    response = client.delete(f"/api/v1/admin/users/{actor_id}", headers=headers["admin"])
    assert response.status_code == 204
    response = client.get(f"/api/v1/audit/user/{actor_id}", headers=headers["admin"])
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["action"] == "login"


def test_audit_insert_failure_rolls_back_account_creation(client, db, headers):
    def reject_audit_insert(*args):
        raise RuntimeError("Audit storage unavailable")

    event.listen(AuditLog, "before_insert", reject_audit_insert)
    try:
        with pytest.raises(RuntimeError, match="Audit storage unavailable"):
            client.post(
                "/api/v1/admin/users",
                headers=headers["admin"],
                json={"email": "rollback@example.com", "full_name": "Rollback User", "password": "StrongPassword123!"},
            )
    finally:
        event.remove(AuditLog, "before_insert", reject_audit_insert)
    assert db.query(User).filter_by(email="rollback@example.com").first() is None
    assert logs(db) == []


@pytest.mark.parametrize("operation", ["update", "delete"])
def test_audit_insert_failure_rolls_back_existing_account_changes(
    client, db, accounts, headers, operation
):
    user_id = accounts["user"].id

    def reject_audit_insert(*args):
        raise RuntimeError("Audit storage unavailable")

    event.listen(AuditLog, "before_insert", reject_audit_insert)
    try:
        with pytest.raises(RuntimeError, match="Audit storage unavailable"):
            if operation == "update":
                client.patch(
                    f"/api/v1/admin/users/{user_id}",
                    headers=headers["admin"],
                    json={"full_name": "Must Roll Back"},
                )
            else:
                client.delete(f"/api/v1/admin/users/{user_id}", headers=headers["admin"])
    finally:
        event.remove(AuditLog, "before_insert", reject_audit_insert)
    assert db.get(User, user_id).full_name == "Regular User"
    assert logs(db) == []


def test_commit_failure_rolls_back_change_and_records_failure(db, accounts, monkeypatch):
    commit = db.commit
    calls = 0

    def fail_first_commit():
        nonlocal calls
        calls += 1
        if calls == 1:
            raise RuntimeError("Commit failed")
        commit()

    monkeypatch.setattr(db, "commit", fail_first_commit)
    with pytest.raises(RuntimeError, match="Commit failed"):
        with AuditLogService(AuditLogRepository(db)).track(accounts["user"].id, ActionType.Update_user):
            accounts["user"].full_name = "Must Roll Back"
    assert accounts["user"].full_name == "Regular User"
    assert [log.result for log in logs(db)] == ["failure"]


@pytest.mark.parametrize("broker_fails", [False, True])
def test_welcome_email_queue_attempt_is_audited(client, db, accounts, headers, monkeypatch, broker_fails):
    def fake_delay(user_id, email):
        assert user_id == accounts["user"].id
        assert email == "user@example.com"
        if broker_fails:
            raise ConnectionError("Broker unavailable")
        return SimpleNamespace(id="test-task")

    monkeypatch.setattr(admin_routes.send_welcome_email, "delay", fake_delay)
    response = client.post(
        f"/api/v1/admin/users/{accounts['user'].id}/send-welcome-email", headers=headers["admin"]
    )
    assert response.status_code == (503 if broker_fails else 200)
    recorded = logs(db)
    assert len(recorded) == 1
    assert recorded[0].user_id == accounts["admin"].id
    assert recorded[0].action == "send_welcome_email"
    assert recorded[0].result == ("failure" if broker_fails else "success")


def test_last_admin_protection_is_preserved(db, accounts):
    service = UserService(db, UserRepository(db), AuditLogService(AuditLogRepository(db)))
    with pytest.raises(HTTPException, match="last active admin"):
        service.protect_last_admin(accounts["admin"], True)


def test_startup_creates_audit_table_and_logs_bootstrap_once(db_engine, monkeypatch):
    from app import main, seed

    # Exercise actual startup with a fresh schema and a disposable database.
    from app.db.base import Base

    Base.metadata.drop_all(db_engine)
    factory = sessionmaker(bind=db_engine, expire_on_commit=False)
    monkeypatch.setattr(main, "engine", db_engine)
    monkeypatch.setattr(seed, "SessionLocal", factory)
    monkeypatch.setattr(seed.settings, "ADMIN_EMAIL", "bootstrap@example.com")
    monkeypatch.setattr(seed.settings, "ADMIN_PASSWORD", "StrongPassword123!")
    for _ in range(2):
        with TestClient(app) as startup_client:
            assert startup_client.get("/health").status_code == 200
    with factory() as session:
        assert session.query(User).count() == 1
        recorded = logs(session)
        assert len(recorded) == 1
        assert recorded[0].action == "add_user"
        assert recorded[0].user_id is None


def test_success_and_failure_are_committed_for_independent_readers(
    client, db_engine, headers
):
    payload = {
        "email": "durable@example.com",
        "full_name": "Durable User",
        "password": "StrongPassword123!",
    }
    assert client.post(
        "/api/v1/admin/users", headers=headers["admin"], json=payload
    ).status_code == 201
    assert client.post(
        "/api/v1/admin/users", headers=headers["admin"], json=payload
    ).status_code == 409
    with sessionmaker(bind=db_engine)() as reader:
        assert reader.query(User).filter_by(email="durable@example.com").count() == 1
        assert [log.result for log in logs(reader)] == ["success", "failure"]


def test_openapi_exposes_read_only_audit_endpoints():
    paths = app.openapi()["paths"]
    audit_paths = {path: methods for path, methods in paths.items() if "/audit/" in path}
    assert len(audit_paths) == 5
    assert all(set(methods) == {"get"} for methods in audit_paths.values())
