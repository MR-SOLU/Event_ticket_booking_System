import { useEffect, useState } from 'react';
import { Calendar, MapPin, XCircle, QrCode } from 'lucide-react';
import api from '../api/client';
import { formatDateTime } from '../utils/formatDate';
import TicketPassModal from '../components/TicketPassModal';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/me');
      setBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking and release your tickets?')) return;
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.detail || 'Unable to cancel booking');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="pb-6 border-b border-zinc-200 mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-rose-600 font-semibold mb-1">
          Wallet
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">My Tickets</h1>
      </div>

      {loading ? (
        <p className="text-center text-sm text-zinc-500 py-12">Loading your tickets...</p>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-zinc-200">
          <p className="text-zinc-700 font-semibold">You haven&apos;t booked any tickets yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = booking.event
              ? new Date(booking.event.date_time) <= new Date()
              : true;
            const canCancel = booking.status === 'confirmed' && !eventStarted;

            return (
              <div
                key={booking.id}
                className="bg-white rounded-xl border border-zinc-200 overflow-hidden flex flex-col sm:flex-row justify-between"
              >
                <div className="p-6 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                        booking.status === 'confirmed'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                      }`}
                    >
                      {booking.status}
                    </span>
                    <span className="text-xs font-mono text-zinc-400">
                      Booked {formatDateTime(booking.booked_at)}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-zinc-950">
                    {booking.event?.name || `Event #${booking.event_id}`}
                  </h3>

                  {booking.event && (
                    <div className="flex flex-wrap gap-4 text-sm text-zinc-600 pt-1">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-zinc-400" />
                        {booking.event.venue}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-zinc-400" />
                        {formatDateTime(booking.event.date_time)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Ticket Stub */}
                <div className="border-t sm:border-t-0 sm:border-l border-dashed border-zinc-300 bg-[#FAF9F6] p-6 sm:w-60 flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-xs font-mono uppercase text-zinc-500 block">
                      {booking.tickets} {booking.tickets === 1 ? 'Ticket' : 'Tickets'}
                    </span>
                    <span className="text-2xl font-extrabold text-zinc-950 tabular-nums">
                      ₹{booking.total_price}
                    </span>
                  </div>

                  <div className="flex flex-wrap sm:justify-end gap-2">
                    {booking.status === 'confirmed' && (
                      <button
                        onClick={() => setSelectedPass(booking)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-950 text-white hover:bg-zinc-800 transition cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        E-Ticket
                      </button>
                    )}

                    {canCancel && (
                      <button
                        onClick={() => handleCancel(booking.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedPass && (
        <TicketPassModal booking={selectedPass} onClose={() => setSelectedPass(null)} />
      )}
    </div>
  );
}