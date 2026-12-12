from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies.auth import get_current_user, require_admin
from app.models.user import User
from app.repositories.event_repository import EventRepository
from app.services.event_service import EventService
from app.schemas.event import EventCreate, EventUpdate, EventResponse, AddSeatsRequest

router = APIRouter(prefix="/api/events", tags=["Events"])


def get_event_service(db: Session = Depends(get_db)) -> EventService:
    return EventService(EventRepository(db))


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    _: User = Depends(require_admin),
    service: EventService = Depends(get_event_service),
):
    return service.create_event(payload)


@router.get("", response_model=list[EventResponse])
def list_events(
    _: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    return service.list_upcoming_events()


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: Optional[str] = None,
    venue: Optional[str] = None,
    category: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    _: User = Depends(get_current_user),
    service: EventService = Depends(get_event_service),
):
    return service.search_events(
        name=name,
        venue=venue,
        category=category,
        start_date=start_date,
        end_date=end_date,
        min_price=min_price,
        max_price=max_price,
    )


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdate,
    _: User = Depends(require_admin),
    service: EventService = Depends(get_event_service),
):
    return service.update_event(event_id, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    _: User = Depends(require_admin),
    service: EventService = Depends(get_event_service),
):
    service.delete_event(event_id)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    _: User = Depends(require_admin),
    service: EventService = Depends(get_event_service),
):
    return service.add_seats(event_id, payload.seats)