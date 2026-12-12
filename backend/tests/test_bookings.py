from datetime import datetime, timedelta, timezone
from app.models.user import User
from app.dependencies.security import hash_password, create_access_token


def create_user_and_headers(db_session, role="user", email="booker@example.com"):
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
    return user, {"Authorization": f"Bearer {token}"}


def seed_event(client, admin_headers, code="EVT-BK1", days_ahead=7, price=1000.0, seats=10):
    future_dt = (datetime.now(timezone.utc) + timedelta(days=days_ahead)).isoformat()
    res = client.post(
        "/api/events",
        json={
            "event_code": code,
            "name": "DevFest Bengaluru",
            "venue": "KTPO",
            "category": "conference",
            "date_time": future_dt,
            "ticket_price": price,
            "seats_available": seats,
        },
        headers=admin_headers,
    )
    return res.json()


def test_book_tickets_success_decrements_seats_and_calculates_total(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, role="admin", email="admin@example.com")
    _, user_headers = create_user_and_headers(db_session, role="user", email="user1@example.com")
    event = seed_event(client, admin_headers, price=750.0, seats=10)

    res = client.post(f"/api/events/{event['id']}/book", json={"tickets": 3}, headers=user_headers)
    assert res.status_code == 201
    booking = res.json()
    assert booking["tickets"] == 3
    assert booking["total_price"] == 2250.0
    assert booking["status"] == "confirmed"
    assert "booked_at" in booking

    events_res = client.get("/api/events", headers=user_headers)
    updated_event = next(e for e in events_res.json() if e["id"] == event["id"])
    assert updated_event["seats_available"] == 7


def test_book_invalid_ticket_counts_rejected(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, role="admin", email="admin@example.com")
    _, user_headers = create_user_and_headers(db_session, role="user", email="user1@example.com")
    event = seed_event(client, admin_headers, seats=5)

    for bad_payload in [{"tickets": 0}, {"tickets": -2}, {"tickets": 6}, {"tickets": 2.5}]:
        res = client.post(f"/api/events/{event['id']}/book", json=bad_payload, headers=user_headers)
        assert res.status_code in (400, 422)


def test_book_past_event_rejected(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, role="admin", email="admin@example.com")
    _, user_headers = create_user_and_headers(db_session, role="user", email="user1@example.com")
    past_event = seed_event(client, admin_headers, code="EVT-OLD", days_ahead=-1, seats=10)

    res = client.post(f"/api/events/{past_event['id']}/book", json={"tickets": 1}, headers=user_headers)
    assert res.status_code == 400


def test_get_my_bookings_returns_only_own_bookings(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, role="admin", email="admin@example.com")
    _, user1_headers = create_user_and_headers(db_session, role="user", email="u1@example.com")
    _, user2_headers = create_user_and_headers(db_session, role="user", email="u2@example.com")
    event = seed_event(client, admin_headers, seats=20)

    client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user1_headers)
    client.post(f"/api/events/{event['id']}/book", json={"tickets": 4}, headers=user2_headers)

    res = client.get("/api/bookings/me", headers=user1_headers)
    assert res.status_code == 200
    bookings = res.json()
    assert len(bookings) == 1
    assert bookings[0]["tickets"] == 2


def test_cancel_booking_restores_seats_and_blocks_duplicate_or_other_user(client, db_session):
    _, admin_headers = create_user_and_headers(db_session, role="admin", email="admin@example.com")
    _, user1_headers = create_user_and_headers(db_session, role="user", email="u1@example.com")
    _, user2_headers = create_user_and_headers(db_session, role="user", email="u2@example.com")
    event = seed_event(client, admin_headers, seats=10)

    booking = client.post(f"/api/events/{event['id']}/book", json={"tickets": 4}, headers=user1_headers).json()
    booking_id = booking["id"]

    # Another user cannot cancel
    forbidden_res = client.post(f"/api/bookings/{booking_id}/cancel", headers=user2_headers)
    assert forbidden_res.status_code == 403

    # Owner cancels successfully
    cancel_res = client.post(f"/api/bookings/{booking_id}/cancel", headers=user1_headers)
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "cancelled"

    # Seats restored back to 10
    events_res = client.get("/api/events", headers=user1_headers)
    restored_event = next(e for e in events_res.json() if e["id"] == event["id"])
    assert restored_event["seats_available"] == 10

    # Cannot cancel twice
    second_cancel = client.post(f"/api/bookings/{booking_id}/cancel", headers=user1_headers)
    assert second_cancel.status_code == 400