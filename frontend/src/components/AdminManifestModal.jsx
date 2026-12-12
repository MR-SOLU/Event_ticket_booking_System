import { useEffect, useState } from 'react';
import { X, Users } from 'lucide-react';
import api from '../api/client';

export default function AdminManifestModal({ event, onClose }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!event) return;
    api
      .get(`/events/${event.id}/bookings`)
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  }, [event]);

  if (!event) return null;

  const confirmed = bookings.filter((b) => b.status === 'confirmed');
  const totalTicketsSold = confirmed.reduce((sum, b) => sum + b.tickets, 0);
  const totalRevenue = confirmed.reduce((sum, b) => sum + b.total_price, 0);

  return (
    <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-zinc-200">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 mb-4">
          <div>
            <span className="font-mono text-xs text-rose-600 font-semibold">{event.event_code}</span>
            <h3 className="text-lg font-extrabold text-zinc-950 flex items-center gap-2">
              <Users className="w-5 h-5" /> Attendee Manifest — {event.name}
            </h3>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Tickets Sold</span>
            <span className="text-xl font-extrabold text-zinc-950 tabular-nums">{totalTicketsSold}</span>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Seats Left</span>
            <span className="text-xl font-extrabold text-zinc-950 tabular-nums">{event.seats_available}</span>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF9F6] border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Net Revenue</span>
            <span className="text-xl font-extrabold text-emerald-700 tabular-nums">₹{totalRevenue}</span>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-sm text-zinc-500 py-8">Loading manifest...</p>
        ) : bookings.length === 0 ? (
          <p className="text-center text-sm text-zinc-500 py-8 bg-[#FAF9F6] rounded-lg border border-zinc-200">
            No bookings recorded for this event yet.
          </p>
        ) : (
          <div className="max-h-72 overflow-y-auto border border-zinc-200 rounded-lg">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF9F6] border-b border-zinc-200 text-xs font-bold uppercase text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">Attendee</th>
                  <th className="px-4 py-2.5">Qty</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-zinc-900">{b.user_name}</div>
                      <div className="text-xs text-zinc-500">{b.user_email}</div>
                    </td>
                    <td className="px-4 py-2.5 font-mono">{b.tickets}</td>
                    <td className="px-4 py-2.5 font-semibold tabular-nums">₹{b.total_price}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}