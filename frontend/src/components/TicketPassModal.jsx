import { X, Printer, MapPin, Calendar, User, CheckCircle2 } from 'lucide-react';
import { formatDateTime } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';

export default function TicketPassModal({ booking, onClose }) {
  const { user } = useAuth();
  if (!booking) return null;

  const refCode = `EP-${new Date(booking.booked_at).getFullYear()}-${String(booking.id).padStart(4, '0')}`;
  const eventDate = booking.event ? new Date(booking.event.date_time) : null;

  return (
    <div className="fixed inset-0 bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-zinc-200">
        {/* Top Dark Pass Header */}
        <div className="bg-zinc-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded bg-rose-600 text-white font-extrabold text-xs flex items-center justify-center">
              EP
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-zinc-300">
              Official E-Ticket Pass
            </span>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Ticket Body */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> {booking.status}
            </span>
            <span className="font-mono text-xs font-bold text-zinc-500">{refCode}</span>
          </div>

          <h3 className="text-xl font-extrabold text-zinc-950 leading-snug mb-4">
            {booking.event?.name || `Event #${booking.event_id}`}
          </h3>

          <div className="space-y-2.5 text-sm text-zinc-700 bg-[#FAF9F6] p-4 rounded-xl border border-zinc-200">
            <p className="flex items-center gap-2">
              <User className="w-4 h-4 text-zinc-400 shrink-0" />
              <span className="font-semibold">{user?.name || 'Guest Attendee'}</span>
            </p>
            {booking.event && (
              <>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{booking.event.venue}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{formatDateTime(booking.event.date_time)}</span>
                </p>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 text-center">
            <div className="p-3 rounded-xl border border-zinc-200 bg-white">
              <span className="block text-[10px] font-mono uppercase text-zinc-400">Admit</span>
              <span className="text-lg font-extrabold text-zinc-950 tabular-nums">
                {booking.tickets} {booking.tickets === 1 ? 'Person' : 'People'}
              </span>
            </div>
            <div className="p-3 rounded-xl border border-zinc-200 bg-white">
              <span className="block text-[10px] font-mono uppercase text-zinc-400">Total Paid</span>
              <span className="text-lg font-extrabold text-zinc-950 tabular-nums">
                ₹{booking.total_price}
              </span>
            </div>
          </div>
        </div>

        {/* Perforated Barcode Stub */}
        <div className="border-t-2 border-dashed border-zinc-300 bg-[#FAF9F6] px-6 py-5 flex flex-col items-center">
          {/* Crisp SVG Barcode Visual */}
          <svg viewBox="0 0 240 44" className="w-56 h-11 text-zinc-900" aria-label="Ticket Barcode">
            {[
              2, 6, 9, 14, 17, 22, 25, 28, 34, 38, 41, 47, 50, 55, 58, 63, 66, 70, 75, 79, 82, 88,
              92, 95, 100, 104, 109, 112, 117, 121, 125, 130, 134, 138, 143, 147, 151, 156, 160,
              164, 169, 173, 178, 181, 186, 190, 194, 199, 203, 208, 212, 216, 221, 225, 230, 234,
            ].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y="2"
                width={idx % 3 === 0 ? '2.5' : '1.3'}
                height="34"
                fill="currentColor"
              />
            ))}
          </svg>
          <span className="font-mono text-[11px] tracking-[0.25em] text-zinc-500 mt-1">
            {refCode}
          </span>

          <button
            type="button"
            onClick={() => window.print()}
            className="mt-4 w-full py-2.5 bg-zinc-950 text-white rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-zinc-800 transition inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save E-Ticket
          </button>
        </div>
      </div>
    </div>
  );
}