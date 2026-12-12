from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine, SessionLocal
from app.models.user import User
from app.dependencies.security import hash_password
from app.routers import auth, events, bookings
from seed import seed_sample_events


def seed_admin():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@eventhub.com").first()
        if not admin:
            db.add(
                User(
                    name="System Admin",
                    email="admin@eventhub.com",
                    hashed_password=hash_password("Admin@123"),
                    role="admin",
                )
            )
            db.commit()
        seed_sample_events(db)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_admin()
    yield


app = FastAPI(title="Event Ticket Booking System", version="1.0.0", lifespan=lifespan)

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