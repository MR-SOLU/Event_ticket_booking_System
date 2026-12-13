\# EventPass — Event Ticket Booking System



EventPass is a full-stack event discovery and ticket booking web application built with FastAPI, SQLite, React, and Tailwind CSS.



\## Features



For Attendees:

\- Register and log in using JWT authentication.

\- Browse upcoming events with cover banners, category tabs, and sorting by date or price.

\- Search events by title, venue, category, date range, and price range.

\- Book tickets with live total price calculation and real-time seat checks.

\- View booked tickets in "My Tickets", open a printable E-Ticket pass, or cancel upcoming bookings to release seats back to the event.



For Organizers (Admin):

\- View live inventory totals (listed events, available seats, and sold-out shows).

\- Create, edit, and delete events, or add extra seats to existing events.

\- Open the Attendee Manifest for any event to check tickets sold, remaining seats, net revenue, and registered attendees.

\- Automatic startup seeding (`backend/seed.py`) populates the default admin account and sample events.



\## Tech Stack

\- Backend: Python 3.12, FastAPI, SQLAlchemy, SQLite, Pydantic, PyJWT, Passlib/Bcrypt, Pytest

\- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Lucide Icons



\## How to Run Locally



1\. Start the Backend:

&#x20;   cd backend

&#x20;   python -m venv venv

&#x20;   venv\\Scripts\\activate

&#x20;   pip install -r requirements.txt

&#x20;   uvicorn app.main:app --reload



\- Backend API runs at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

\- Default Admin Login: `admin@eventhub.com` / `Admin@123`



2\. Start the Frontend (in a second terminal):

&#x20;   cd frontend

&#x20;   npm install

&#x20;   npm run dev



\- Frontend runs at `http://localhost:5173`.



3\. Run Backend Tests:

&#x20;   cd backend

&#x20;   venv\\Scripts\\activate

&#x20;   pytest -v --cov=app



\## Screenshots

\- `screenshots/01-login.png` — Login page

\- `screenshots/02-admin-create-event.png` — Admin dashboard and event management

\- `screenshots/03-dashboard-search.png` — Event listing and multi-parameter search

\- `screenshots/04-booking-modal.png` — Ticket booking checkout modal

\- `screenshots/05-my-bookings.png` — Digital E-Ticket pass and booking wallet

\- `screenshots/06-admin-manifest.png` — Admin attendee manifest and revenue breakdown



\## Folder Structure

&#x20;   Event\_ticket\_booking\_System/

&#x20;   ├── backend/

&#x20;   │   ├── app/

&#x20;   │   │   ├── dependencies/   # JWT verification, role checks, password hashing

&#x20;   │   │   ├── models/         # SQLAlchemy User, Event, Booking tables

&#x20;   │   │   ├── repositories/   # Database queries

&#x20;   │   │   ├── routers/        # API routes (/api/auth, /api/events, /api/bookings)

&#x20;   │   │   ├── schemas/        # Pydantic request/response models

&#x20;   │   │   ├── services/       # Booking and event business logic

&#x20;   │   │   └── main.py         # App entry point and startup seeding

&#x20;   │   ├── tests/              # Pytest test suite (16 tests)

&#x20;   │   ├── seed.py             # Sample event seeder

&#x20;   │   └── requirements.txt

&#x20;   ├── frontend/

&#x20;   │   ├── src/

&#x20;   │   │   ├── api/            # Axios client with auth header interceptor

&#x20;   │   │   ├── components/     # Navbar, BookingModal, TicketPassModal, EventFormModal, AdminManifestModal

&#x20;   │   │   ├── context/        # Auth state management

&#x20;   │   │   ├── pages/          # LoginPage, RegisterPage, EventsDashboard, MyBookingsPage

&#x20;   │   │   └── utils/          # Cover banner fallback and date formatting helpers

&#x20;   │   └── package.json

&#x20;   ├── prompts/

&#x20;   │   └── session-log.md      # Development and prompt log

&#x20;   ├── screenshots/            # Application screenshots

&#x20;   ├── README.md

&#x20;   └── TEST\_REPORT.md



\## My AI Usage



\- AI Tools Used: Google Gemini

\- How I Used AI:

&#x20; - Architecture \& Boilerplate: Used Gemini to structure the layered FastAPI backend (`models`, `schemas`, `repositories`, `services`, `dependencies`, and `routers`) and React + Tailwind CSS frontend components.

&#x20; - Test-Driven Development (TDD): Used Gemini to design `pytest` test cases covering authentication, RBAC guards, multi-parameter event search, atomic seat booking, and booking cancellation rollbacks before implementing the endpoints.

&#x20; - Debugging \& UI Refinement: Used Gemini to troubleshoot SQLAlchemy relationship joins in the admin attendee manifest endpoint, standardize UTC ISO-8601 datetime handling, implement `DD MMM YYYY` date formatting, and refine the responsive box-office UI.

\- Reflection on Workflow Impact: Using Gemini accelerated boilerplate setup and helped enforce clean separation of concerns between routes, services, and database models. Writing `pytest` cases first gave immediate feedback while building endpoints and prevented regressions during UI and schema updates.

