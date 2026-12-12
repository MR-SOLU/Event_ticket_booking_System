from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.models import user, event
from app.routers import auth, events

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Event Ticket Booking System API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}