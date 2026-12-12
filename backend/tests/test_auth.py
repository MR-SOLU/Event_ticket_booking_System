def test_register_user_success(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Solai Raj",
            "email": "solai@example.com",
            "password": "StrongPassword123"
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "solai@example.com"
    assert data["name"] == "Solai Raj"
    assert data["role"] == "user"
    assert "id" in data
    assert "password" not in data


def test_register_duplicate_email_fails(client):
    payload = {
        "name": "Solai Raj",
        "email": "solai@example.com",
        "password": "StrongPassword123"
    }
    client.post("/api/auth/register", json=payload)
    response = client.post("/api/auth/register", json=payload)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"].lower()


def test_login_success_returns_jwt(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Solai Raj",
            "email": "solai@example.com",
            "password": "StrongPassword123"
        },
    )
    response = client.post(
        "/api/auth/login",
        json={
            "email": "solai@example.com",
            "password": "StrongPassword123"
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_credentials_fails(client):
    client.post(
        "/api/auth/register",
        json={
            "name": "Solai Raj",
            "email": "solai@example.com",
            "password": "StrongPassword123"
        },
    )
    response = client.post(
        "/api/auth/login",
        json={
            "email": "solai@example.com",
            "password": "WrongPassword"
        },
    )
    assert response.status_code == 401