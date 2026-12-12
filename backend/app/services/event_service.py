from datetime import datetime, timezone
from typing import Optional
from fastapi import HTTPException, status
from app.repositories.event_repository import EventRepository
from app.schemas.event import EventCreate, EventUpdate
from app.models.event import Event


class EventService:
    def __init__(self, event_repo: EventRepository):
        self.event_repo = event_repo

    def create_event(self, payload: EventCreate) -> Event:
        if self.event_repo.get_by_code(payload.event_code):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Event code already exists",
            )
        return self.event_repo.create(payload.model_dump())

    def list_upcoming_events(self) -> list[Event]:
        return self.event_repo.get_upcoming(datetime.now(timezone.utc))

    def search_events(
        self,
        name: Optional[str] = None,
        venue: Optional[str] = None,
        category: Optional[str] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
        min_price: Optional[float] = None,
        max_price: Optional[float] = None,
    ) -> list[Event]:
        return self.event_repo.search(
            name=name,
            venue=venue,
            category=category,
            start_date=start_date,
            end_date=end_date,
            min_price=min_price,
            max_price=max_price,
        )

    def update_event(self, event_id: int, payload: EventUpdate) -> Event:
        event = self.event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

        updates = payload.model_dump(exclude_unset=True)
        if "event_code" in updates and updates["event_code"] != event.event_code:
            if self.event_repo.get_by_code(updates["event_code"]):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Event code already exists",
                )
        return self.event_repo.update(event, updates)

    def delete_event(self, event_id: int) -> None:
        event = self.event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
        self.event_repo.delete(event)

    def add_seats(self, event_id: int, seats: int) -> Event:
        event = self.event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
        return self.event_repo.update(event, {"seats_available": event.seats_available + seats})