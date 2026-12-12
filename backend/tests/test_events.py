from datetime import datetime, timedelta, timezone
from app.models.user import User
from app.dependencies.security import hash_password, create_access_token


def get_auth_headers(db_session, role="user", email="user@example.com"):
    user = User(
        name="Test User",
        email=email,
        hashed_password=hash_password("Password123"),
        role=role,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"Authorization": f"Bearer {token}"}


def sample_event_payload(code="EVT-101", days_ahead=10):
    future_dt = (datetime.now(timezone.utc) + timedelta(days=days_ahead)).isoformat()
    return {
        "event_code": code,
        "name": "Bengaluru Tech Summit",
        "venue": "BIEC",
        "category": "conference",
        "date_time": future_dt,
        "ticket_price": 1500.0,
        "seats_available": 100,
    }


def test_create_event_admin_success(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    response = client.post("/api/events", json=sample_event_payload(), headers=headers)
    assert response.status_code == 201
    data = response.json()
    assert data["event_code"] == "EVT-101"
    assert data["seats_available"] == 100


def test_create_event_non_admin_forbidden(client, db_session):
    headers = get_auth_headers(db_session, role="user", email="normal@example.com")
    response = client.post("/api/events", json=sample_event_payload(), headers=headers)
    assert response.status_code == 403


def test_create_duplicate_event_code_rejected(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    client.post("/api/events", json=sample_event_payload("EVT-DUP"), headers=headers)
    response = client.post("/api/events", json=sample_event_payload("EVT-DUP"), headers=headers)
    assert response.status_code == 400
    assert "event code" in response.json()["detail"].lower()


def test_list_upcoming_events_excludes_past(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    client.post("/api/events", json=sample_event_payload("EVT-FUTURE", days_ahead=5), headers=headers)
    client.post("/api/events", json=sample_event_payload("EVT-PAST", days_ahead=-2), headers=headers)

    user_headers = get_auth_headers(db_session, role="user", email="viewer@example.com")
    response = client.get("/api/events", headers=user_headers)
    assert response.status_code == 200
    codes = [e["event_code"] for e in response.json()]
    assert "EVT-FUTURE" in codes
    assert "EVT-PAST" not in codes


def test_search_events_by_filters(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    client.post("/api/events", json=sample_event_payload("EVT-1", days_ahead=5), headers=headers)
    rock_event = sample_event_payload("EVT-2", days_ahead=15)
    rock_event.update({"name": "Rock Fest", "venue": "Palace Grounds", "category": "concert", "ticket_price": 500.0})
    client.post("/api/events", json=rock_event, headers=headers)

    response = client.get("/api/events/search?category=concert&max_price=600", headers=headers)
    assert response.status_code == 200
    results = response.json()
    assert len(results) == 1
    assert results[0]["event_code"] == "EVT-2"


def test_update_and_delete_event_admin_only(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    created = client.post("/api/events", json=sample_event_payload("EVT-UPD"), headers=headers).json()
    event_id = created["id"]

    update_res = client.put(
        f"/api/events/{event_id}",
        json={"name": "Updated Summit", "ticket_price": 2000.0},
        headers=headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["name"] == "Updated Summit"

    del_res = client.delete(f"/api/events/{event_id}", headers=headers)
    assert del_res.status_code == 204


def test_add_seats_admin_only(client, db_session):
    headers = get_auth_headers(db_session, role="admin", email="admin@example.com")
    created = client.post("/api/events", json=sample_event_payload("EVT-SEAT"), headers=headers).json()
    event_id = created["id"]

    res = client.post(f"/api/events/{event_id}/add-seats", json={"seats": 50}, headers=headers)
    assert res.status_code == 200
    assert res.json()["seats_available"] == 150