import pytest

from app.core.security import verify_password
from app.models.auditLog import AuditLog


def test_password_change_requires_current_password_and_updates_login(
    client, db, accounts, headers
):
    response = client.patch(
        "/api/v1/users/me",
        headers=headers["user"],
        json={
            "old_password": "StrongPassword123!",
            "password": " UpdatedPassword123! ",
        },
    )
    assert response.status_code == 200
    assert not {"password", "old_password", "hashed_password"} & response.json().keys()
    assert verify_password(" UpdatedPassword123! ", accounts["user"].hashed_password)
    recorded = db.query(AuditLog).one()
    assert (recorded.user_id, recorded.action, recorded.result) == (
        accounts["user"].id, "update_user", "success"
    )

    old_login = client.post(
        "/api/v1/auth/login",
        data={"username": accounts["user"].email, "password": "StrongPassword123!"},
    )
    assert old_login.status_code == 401
    new_login = client.post(
        "/api/v1/auth/login",
        data={"username": accounts["user"].email, "password": " UpdatedPassword123! "},
    )
    assert new_login.status_code == 200


@pytest.mark.parametrize(
    "old_password,detail",
    [
        (None, "Old password is required"),
        ("IncorrectPassword123!", "Old password is incorrect"),
    ],
)
def test_rejected_password_change_preserves_profile_and_records_failure(
    client, db, accounts, headers, old_password, detail
):
    original_hash = accounts["user"].hashed_password
    payload = {"full_name": "Must Not Save", "password": "UpdatedPassword123!"}
    if old_password is not None:
        payload["old_password"] = old_password
    response = client.patch(
        "/api/v1/users/me", headers=headers["user"], json=payload
    )
    assert response.status_code == 400
    assert response.json()["detail"] == detail
    db.refresh(accounts["user"])
    assert accounts["user"].hashed_password == original_hash
    assert accounts["user"].full_name == "Regular User"
    recorded = db.query(AuditLog).one()
    assert (recorded.user_id, recorded.action, recorded.result) == (
        accounts["user"].id, "update_user", "failure"
    )


def test_profile_update_does_not_require_old_password(client, accounts, headers):
    original_hash = accounts["user"].hashed_password
    response = client.patch(
        "/api/v1/users/me",
        headers=headers["user"],
        json={"full_name": "Updated Profile"},
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Profile"
    assert accounts["user"].hashed_password == original_hash


def test_old_password_alone_does_not_count_as_an_account_update(client, headers):
    response = client.patch(
        "/api/v1/users/me",
        headers=headers["user"],
        json={"old_password": "StrongPassword123!"},
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "No changes provided"


def test_admin_can_still_reset_another_users_password(client, accounts, headers):
    response = client.patch(
        f"/api/v1/admin/users/{accounts['user'].id}",
        headers=headers["admin"],
        json={"password": "AdminResetPassword123!"},
    )
    assert response.status_code == 200
    assert verify_password("AdminResetPassword123!", accounts["user"].hashed_password)
