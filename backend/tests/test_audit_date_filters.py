from datetime import datetime, timedelta

import pytest

from app.models.auditLog import AuditLog


def test_date_filter_boundaries_timezone_and_pagination(client, db, accounts, headers):
    start = datetime(2026, 12, 11, 22)
    end = datetime(2026, 12, 12, 22)
    records = [
        AuditLog(user_id=accounts["user"].id, action="login", result="failure", timestamp=value)
        for value in [start - timedelta(seconds=1), start, end - timedelta(seconds=1), end]
    ]
    records.append(AuditLog(user_id=accounts["admin"].id, action="login", result="failure", timestamp=start))
    records.append(AuditLog(user_id=accounts["user"].id, action="update_user", result="success", timestamp=start))
    db.add_all(records)
    db.commit()
    params = {
        "username": accounts["user"].email,
        "action": "login",
        "result": "failure",
        "date_from": "2026-12-12T00:00:00+02:00",
        "date_to": "2026-12-13T00:00:00+02:00",
    }
    response = client.get("/api/v1/audit/", headers=headers["admin"], params=params)
    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == [records[2].id, records[1].id]
    response = client.get(
        "/api/v1/audit/", headers=headers["admin"], params={**params, "skip": 1, "limit": 1}
    )
    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == [records[1].id]


@pytest.mark.parametrize(
    "params,expected",
    [
        ({}, [2, 1, 0]),
        ({"date_from": "2026-12-12T00:00:00Z"}, [2, 1]),
        ({"date_to": "2026-12-13T00:00:00Z"}, [1, 0]),
        ({"date_from": "2026-12-12T00:00:00Z", "date_to": "2026-12-13T00:00:00Z"}, [1]),
    ],
)
def test_optional_date_bounds(client, db, accounts, headers, params, expected):
    records = [
        AuditLog(user_id=accounts["user"].id, action="login", result="success", timestamp=datetime(2026, 12, day))
        for day in [11, 12, 13]
    ]
    db.add_all(records)
    db.commit()
    response = client.get("/api/v1/audit/", headers=headers["admin"], params=params)
    assert response.status_code == 200
    assert [row["id"] for row in response.json()] == [records[index].id for index in expected]


@pytest.mark.parametrize(
    "params",
    [
        {"date_from": "invalid"},
        {"date_to": "2026-12-12T00:00:00"},
        {"date_from": "2026-12-13T00:00:00Z", "date_to": "2026-12-12T00:00:00Z"},
        {"date_from": "2026-12-12T00:00:00Z", "date_to": "2026-12-12T00:00:00Z"},
    ],
)
def test_invalid_date_filters_return_validation_errors(client, headers, params):
    response = client.get("/api/v1/audit/", headers=headers["admin"], params=params)
    assert response.status_code == 422
