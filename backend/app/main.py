import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine, SessionLocal
from app.models import user, event, booking
from app.models.user import User
from app.dependencies.security import hash_password
from app.routers import auth, events, bookings

Base.metadata.create_all(bind=engine)


def seed_admin_user() -> None:
    db = SessionLocal()
    try:
        admin_email = os.getenv("ADMIN_EMAIL", "admin@eventhub.com")
        admin_password = os.getenv("ADMIN_PASSWORD", "Admin@123")
        existing_admin = db.query(User).filter(User.email == admin_email).first()
        if not existing_admin:
            admin_user = User(
                name="System Admin",
                email=admin_email,
                hashed_password=hash_password(admin_password),
                role="admin",
            )
            db.add(admin_user)
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    seed_admin_user()
    yield


app = FastAPI(title="Event Ticket Booking System API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}