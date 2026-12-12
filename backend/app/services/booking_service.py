from datetime import datetime, timezone
from fastapi import HTTPException, status
from app.repositories.booking_repository import BookingRepository
from app.repositories.event_repository import EventRepository
from app.models.booking import Booking


class BookingService:
    def __init__(self, booking_repo: BookingRepository, event_repo: EventRepository):
        self.booking_repo = booking_repo
        self.event_repo = event_repo

    @staticmethod
    def _ensure_utc(dt: datetime) -> datetime:
        if dt.tzinfo is None:
            return dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)

    def book_tickets(self, user_id: int, event_id: int, tickets: int) -> Booking:
        event = self.event_repo.get_by_id(event_id)
        if not event:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

        now = datetime.now(timezone.utc)
        if self._ensure_utc(event.date_time) <= now:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot book tickets for an event that has already started or passed",
            )

        if tickets < 1 or tickets > event.seats_available:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid ticket quantity or insufficient seats available",
            )

        event.seats_available -= tickets
        booking = Booking(
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            total_price=round(event.ticket_price * tickets, 2),
            booked_at=now,
            status="confirmed",
        )
        return self.booking_repo.create(booking)

    def get_user_bookings(self, user_id: int) -> list[Booking]:
        return self.booking_repo.get_by_user(user_id)

    def cancel_booking(self, user_id: int, booking_id: int) -> Booking:
        booking = self.booking_repo.get_by_id(booking_id)
        if not booking:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")

        if booking.user_id != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only cancel your own bookings",
            )

        if booking.status == "cancelled":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Booking is already cancelled",
            )

        now = datetime.now(timezone.utc)
        if booking.event and self._ensure_utc(booking.event.date_time) <= now:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot cancel a booking after the event has started",
            )

        booking.status = "cancelled"
        if booking.event:
            booking.event.seats_available += booking.tickets

        return self.booking_repo.save(booking)