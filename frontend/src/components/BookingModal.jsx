import { useState } from 'react';
import { X, Minus, Plus, CheckCircle2, Ticket } from 'lucide-react';
import api from '../api/client';
import { formatDateTime } from '../utils/formatDate';
import { getEventBanner } from '../utils/eventMedia';

export default function BookingModal({ event, onClose, onSuccess, onViewTicket }) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  if (!event) return null;

  const totalPrice = (event.ticket_price * tickets).toFixed(2);

  const adjustTickets = (delta) => {
    setTickets((prev) => {
      const next = Number(prev) + delta;
      if (next < 1) return 1;
      if (next > event.seats_available) return event.seats_available;
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post(`/events/${event.id}/book`, { tickets: Number(tickets) });
      setConfirmedBooking({ ...res.data, event });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Booking failed. Please check ticket availability.');
    } finally {
      setLoading(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-extrabold text-zinc-950">Seats Reserved!</h3>
          <p className="text-sm text-zinc-600 mt-1">
            {confirmedBooking.tickets} {confirmedBooking.tickets === 1 ? 'ticket' : 'tickets'} confirmed for{' '}
            <span className="font-semibold text-zinc-900">{event.name}</span>.
          </p>

          <div className="my-5 p-4 rounded-xl bg-[#FAF9F6] border border-zinc-200 flex items-center justify-between text-sm">
            <span className="text-zinc-500 font-mono">TOTAL PAID</span>
            <span className="text-lg font-extrabold text-zinc-950 tabular-nums">
              ₹{confirmedBooking.total_price}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-zinc-300 rounded-lg text-sm font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onViewTicket) onViewTicket(confirmedBooking);
              }}
              className="flex-1 py-2.5 bg-zinc-950 text-white rounded-lg text-sm font-bold hover:bg-zinc-800 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Ticket className="w-4 h-4" />
              View E-Ticket
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-zinc-200">
        <div className="relative h-32 bg-zinc-900">
          <img
            src={getEventBanner(event)}
            alt={event.name}
            className="w-full h-full object-cover opacity-80"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-zinc-950/70 text-white flex items-center justify-center hover:bg-zinc-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <span className="text-xs font-mono font-semibold text-rose-600">{event.event_code}</span>
          <h3 className="text-lg font-extrabold text-zinc-950 mt-0.5">{event.name}</h3>
          <p className="text-xs text-zinc-500 mt-1 mb-5">
            {event.venue} • {formatDateTime(event.date_time)}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#FAF9F6] border border-zinc-200">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Tickets
                </span>
                <span className="text-xs text-zinc-500">{event.seats_available} seats available</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustTickets(-1)}
                  className="w-8 h-8 rounded-lg border border-zinc-300 bg-white flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min="1"
                  max={event.seats_available}
                  step="1"
                  required
                  value={tickets}
                  onChange={(e) => setTickets(e.target.value)}
                  className="w-14 text-center py-1 border border-zinc-300 rounded-lg text-sm font-extrabold bg-white tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => adjustTickets(1)}
                  className="w-8 h-8 rounded-lg border border-zinc-300 bg-white flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-zinc-600 px-1">
              <div className="flex justify-between">
                <span>
                  ₹{event.ticket_price} × {tickets} {Number(tickets) === 1 ? 'ticket' : 'tickets'}
                </span>
                <span className="font-mono">₹{totalPrice}</span>
              </div>
              <div className="flex justify-between">
                <span>Booking & Convenience Fee</span>
                <span className="font-mono text-emerald-700">FREE</span>
              </div>
            </div>

            <div className="flex items-center justify-between py-3.5 px-4 bg-zinc-950 text-white rounded-xl">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Total Payable</span>
              <span className="text-xl font-extrabold tabular-nums">₹{totalPrice}</span>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-zinc-300 rounded-lg text-sm font-semibold text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 bg-rose-600 text-white rounded-lg text-sm font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}