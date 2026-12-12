from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, StrictInt, Field, field_serializer
from app.schemas.event import EventResponse


class BookingCreate(BaseModel):
    tickets: StrictInt = Field(..., ge=1)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: float
    booked_at: datetime
    status: str
    event: Optional[EventResponse] = None

    model_config = {"from_attributes": True}

    @field_serializer("booked_at")
    def serialize_booked_at(self, dt: datetime) -> str:
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


class AdminEventBookingResponse(BaseModel):
    id: int
    user_name: str
    user_email: str
    tickets: int
    total_price: float
    booked_at: datetime
    status: str

    @field_serializer("booked_at")
    def serialize_booked_at(self, dt: datetime) -> str:
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")