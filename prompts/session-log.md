\# Development \& Prompt Log



\## Summary of Build Steps



1\. Backend Setup and Database Schema:

&#x20;  - Structured the FastAPI backend into `models`, `schemas`, `repositories`, `services`, `dependencies`, and `routers`.

&#x20;  - Standardized UTC ISO-8601 timestamps across Pydantic responses so date validation works consistently in SQLite.



2\. Automated Testing:

&#x20;  - Configured `tests/conftest.py` to override `get\_db` with an isolated `test\_events.db` session.

&#x20;  - Wrote 16 pytest cases covering registration, login, admin-only routes, event search filters, seat deductions, and cancellation rollbacks.



3\. Frontend UI and Additional Features:

&#x20;  - Built the React + Tailwind interface with login/register pages, category filter tabs, multi-criteria search, and sorting by date or price.

&#x20;  - Added event cover images with category fallbacks, stepper ticket selection, printable E-Ticket passes, an admin attendee manifest view (`GET /api/events/{id}/bookings`), `DD MMM YYYY` date formatting, and startup event seeding (`seed.py`).



4\. Fixes During Integration:

&#x20;  - Aligned `User.hashed\_password` in `app/main.py` startup admin seeding.

&#x20;  - Updated `list\_event\_bookings` in `app/routers/events.py` to join `Booking` with `User` on `user\_id`.

&#x20;  - Added `frontend/src/utils/eventMedia.js` and `frontend/src/utils/formatDate.js` for clean media fallbacks and consistent date rendering.

