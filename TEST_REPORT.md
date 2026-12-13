# Test & Verification Report

## Automated Backend Tests (Pytest)
All 16 integration and unit tests pass when running `pytest -v --cov=app` from the `backend/` folder. Tests run against a separate SQLite test database (`test_events.db`) with automatic rollback between test cases.

- Authentication (`tests/test_auth.py` — 4/4 passed): User registration, duplicate email error (`400`), JWT token generation on login, and invalid password rejection (`401`).
- Event Management (`tests/test_events.py` — 7/7 passed): Admin event creation (`201`), blocking non-admin edits (`403`), duplicate event code rejection (`400`), filtering out past events, multi-parameter search (`name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, `max_price`), event update/delete, and adding extra seats (`POST /api/events/{id}/add-seats`).
- Bookings (`tests/test_bookings.py` — 5/5 passed): Booking tickets with atomic seat reduction and price calculation (`201`), rejecting zero or excess ticket counts (`400`/`422`), blocking bookings for past events (`400`), returning user-specific bookings (`GET /api/bookings/me`), and cancelling bookings with automatic seat restoration (`POST /api/bookings/{id}/cancel`).

## Manual End-to-End Verification
Verified locally with FastAPI (`http://127.0.0.1:8000`) and React (`http://localhost:5173`):

1. `screenshots/01-login.png` — Checked user registration, login validation, password visibility toggle, and JWT session persistence.
2. `screenshots/02-admin-create-event.png` — Logged in as `admin@eventhub.com` and verified the organizer summary metrics (listed events, available seats, sold-out shows) along with event creation and `+Seats` controls.
3. `screenshots/03-dashboard-search.png` — Verified seeded sample events, category filter tabs, multi-filter search bar, date/price sorting, `DD MMM YYYY` date display, and low-seat alerts.
4. `screenshots/04-booking-modal.png` — Checked ticket stepper controls, live total calculation, and seat availability limits.
5. `screenshots/05-my-bookings.png` — Verified user booking history, the printable E-Ticket pass modal (`EP-YYYY-XXXX`), and pre-event booking cancellation restoring seats.
6. `screenshots/06-admin-manifest.png` — Verified the admin attendee manifest modal (`GET /api/events/{id}/bookings`) displaying tickets sold, remaining seats, net revenue, and attendee list.