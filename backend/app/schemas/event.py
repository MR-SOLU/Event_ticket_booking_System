from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field, field_serializer


class EventCreate(BaseModel):
    event_code: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    venue: str = Field(..., min_length=1)
    category: str = Field(..., min_length=1)
    date_time: datetime
    ticket_price: float = Field(..., ge=0)
    seats_available: int = Field(..., ge=0)
    image_url: Optional[str] = None


class EventUpdate(BaseModel):
    event_code: Optional[str] = Field(None, min_length=1)
    name: Optional[str] = Field(None, min_length=1)
    venue: Optional[str] = Field(None, min_length=1)
    category: Optional[str] = Field(None, min_length=1)
    date_time: Optional[datetime] = None
    ticket_price: Optional[float] = Field(None, ge=0)
    seats_available: Optional[int] = Field(None, ge=0)
    image_url: Optional[str] = None


class AddSeatsRequest(BaseModel):
    seats: int = Field(..., ge=1)


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_time: datetime
    ticket_price: float
    seats_available: int
    image_url: Optional[str] = None

    model_config = {"from_attributes": True}

    @field_serializer("date_time")
    def serialize_dt(self, dt: datetime) -> str:
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")