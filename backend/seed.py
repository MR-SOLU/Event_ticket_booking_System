from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.database import SessionLocal, Base, engine
from app.models.event import Event

SAMPLE_EVENTS = [
    {
        "event_code": "BLR-SYMPH-01",
        "name": "Symphony Under the Stars: Live Orchestra",
        "venue": "Chowdiah Memorial Hall, Bengaluru",
        "category": "concert",
        "days_ahead": 5,
        "hour": 19,
        "ticket_price": 1299.0,
        "seats_available": 42,
        "image_url": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
    },
    {
        "event_code": "AI-SUMMIT-26",
        "name": "India AI & Cloud Architecture Summit 2026",
        "venue": "BIEC Convention Centre, Bengaluru",
        "category": "conference",
        "days_ahead": 9,
        "hour": 10,
        "ticket_price": 2499.0,
        "seats_available": 120,
        "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80",
    },
    {
        "event_code": "PKL-FINALS-09",
        "name": "Pro Kabaddi & Kho-Kho Championship Night",
        "venue": "Sree Kanteerava Indoor Stadium, Bengaluru",
        "category": "sports",
        "days_ahead": 12,
        "hour": 18,
        "ticket_price": 799.0,
        "seats_available": 7,
        "image_url": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
    },
    {
        "event_code": "SHAKES-MOD-04",
        "name": "Macbeth: Modern Noir Stage Production",
        "venue": "Ranga Shankara, JP Nagar, Bengaluru",
        "category": "theatre",
        "days_ahead": 15,
        "hour": 19,
        "ticket_price": 550.0,
        "seats_available": 28,
        "image_url": "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=900&q=80",
    },
    {
        "event_code": "SYS-DESIGN-WS",
        "name": "Hands-On Distributed Systems & FastAPI Workshop",
        "venue": "PES University Tech Auditorium, Bengaluru",
        "category": "workshop",
        "days_ahead": 18,
        "hour": 11,
        "ticket_price": 499.0,
        "seats_available": 0,
        "image_url": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80",
    },
]


def seed_sample_events(db: Session) -> int:
    now = datetime.now(timezone.utc)
    inserted = 0
    for item in SAMPLE_EVENTS:
        exists = db.query(Event).filter(Event.event_code == item["event_code"]).first()
        if exists:
            continue
        event_dt = (now + timedelta(days=item["days_ahead"])).replace(
            hour=item["hour"], minute=0, second=0, microsecond=0, tzinfo=None
        )
        db.add(
            Event(
                event_code=item["event_code"],
                name=item["name"],
                venue=item["venue"],
                category=item["category"],
                date_time=event_dt,
                ticket_price=item["ticket_price"],
                seats_available=item["seats_available"],
                image_url=item["image_url"],
            )
        )
        inserted += 1
    db.commit()
    return inserted


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        count = seed_sample_events(session)
        print(f"Seeded {count} sample events.")
    finally:
        session.close()