import { useState } from 'react';
import { X, Ticket } from 'lucide-react';
import api from '../api/client';

export default function BookingModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!event) return null;

  const totalPrice = (event.ticket_price * tickets).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(`/events/${event.id}/book`, { tickets: Number(tickets) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Booking failed. Please check ticket availability.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-indigo-600" />
            Book Tickets
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-50 rounded-xl p-4 mb-4 border border-slate-200">
          <p className="text-xs font-semibold text-indigo-600 uppercase">{event.event_code}</p>
          <p className="font-bold text-slate-900 text-base">{event.name}</p>
          <p className="text-sm text-slate-600 mt-1">{event.venue}</p>
          <p className="text-xs text-slate-500 mt-1">
            {new Date(event.date_time).toLocaleString()} • {event.seats_available} seats left
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Number of Tickets (Max {event.seats_available})
            </label>
            <input
              type="number"
              min="1"
              max={event.seats_available}
              step="1"
              required
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex items-center justify-between py-3 px-4 bg-indigo-50 rounded-xl">
            <span className="text-sm font-medium text-indigo-900">Total Amount</span>
            <span className="text-xl font-bold text-indigo-700">₹{totalPrice}</span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Confirming...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}