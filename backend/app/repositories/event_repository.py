from datetime import datetime
from typing import Optional
from sqlalchemy.orm import Session
from app.models.event import Event


class EventRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, event_id: int) -> Event | None:
        return self.db.query(Event).filter(Event.id == event_id).first()

    def get_by_code(self, event_code: str) -> Event | None:
        return self.db.query(Event).filter(Event.event_code == event_code).first()

    def get_upcoming(self, now: datetime) -> list[Event]:
        return (
            self.db.query(Event)
            .filter(Event.date_time > now)
            .order_by(Event.date_time.asc())
            .all()
        )

    def search(
        self,
        name: Optional[str] = None,
        venue: Optional[str] = None,
        category: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
    ) -> list[Event]:
        query = self.db.query(Event)
        if name:
            query = query.filter(Event.name.ilike(f"%{name}%"))
        if venue:
            query = query.filter(Event.venue.ilike(f"%{venue}%"))
        if category:
            query = query.filter(Event.category.ilike(category))
        if start_date:
            query = query.filter(Event.date_time >= start_date)
        if end_date:
            query = query.filter(Event.date_time <= end_date)
        if min_price is not None:
            query = query.filter(Event.ticket_price >= min_price)
        if max_price is not None:
            query = query.filter(Event.ticket_price <= max_price)
        return query.order_by(Event.date_time.asc()).all()

    def create(self, event_data: dict) -> Event:
        event = Event(**event_data)
        self.db.add(event)
        self.db.commit()
        self.db.refresh(event)
        return event

    def update(self, event: Event, updates: dict) -> Event:
        for key, value in updates.items():
            setattr(event, key, value)
        self.db.commit()
        self.db.refresh(event)
        return event

    def delete(self, event: Event) -> None:
        self.db.delete(event)
        self.db.commit()