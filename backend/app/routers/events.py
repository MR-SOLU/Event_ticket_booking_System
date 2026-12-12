from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.event import Event
from app.models.booking import Booking
from app.models.user import User
from app.schemas.event import EventCreate, EventUpdate, AddSeatsRequest, EventResponse
from app.schemas.booking import AdminEventBookingResponse
from app.dependencies.auth import require_admin

router = APIRouter(prefix="/api/events", tags=["Events"])


def _to_naive_utc(dt: datetime) -> datetime:
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    return (
        db.query(Event)
        .filter(Event.date_time > now)
        .order_by(Event.date_time.asc())
        .all()
    )


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: Optional[str] = Query(None),
    venue: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Event)

    if name:
        query = query.filter(Event.name.ilike(f"%{name}%"))
    if venue:
        query = query.filter(Event.venue.ilike(f"%{venue}%"))
    if category:
        query = query.filter(Event.category.ilike(f"%{category}%"))
    if start_date:
        query = query.filter(Event.date_time >= _to_naive_utc(start_date))
    if end_date:
        query = query.filter(Event.date_time <= _to_naive_utc(end_date))
    if min_price is not None:
        query = query.filter(Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.filter(Event.ticket_price <= max_price)

    return query.order_by(Event.date_time.asc()).all()


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    existing = db.query(Event).filter(Event.event_code == payload.event_code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event code already exists",
        )
    data = payload.model_dump()
    data["date_time"] = _to_naive_utc(data["date_time"])
    event = Event(**data)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

    updates = payload.model_dump(exclude_unset=True)
    if "event_code" in updates and updates["event_code"] != event.event_code:
        dup = db.query(Event).filter(Event.event_code == updates["event_code"]).first()
        if dup:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Event code already exists")

    if "date_time" in updates and updates["date_time"] is not None:
        updates["date_time"] = _to_naive_utc(updates["date_time"])

    for key, value in updates.items():
        setattr(event, key, value)

    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    db.delete(event)
    db.commit()
    return None


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    event.seats_available += payload.seats
    db.commit()
    db.refresh(event)
    return event


@router.get("/{event_id}/bookings", response_model=list[AdminEventBookingResponse])
def list_event_bookings(
    event_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

    bookings = (
        db.query(Booking)
        .options(joinedload(Booking.user))
        .filter(Booking.event_id == event_id)
        .order_by(Booking.booked_at.desc())
        .all()
    )
    return [
        AdminEventBookingResponse(
            id=b.id,
            user_name=b.user.name if b.user else f"User #{b.user_id}",
            user_email=b.user.email if b.user else "N/A",
            tickets=b.tickets,
            total_price=b.total_price,
            booked_at=b.booked_at,
            status=b.status,
        )
        for b in bookings
    ]