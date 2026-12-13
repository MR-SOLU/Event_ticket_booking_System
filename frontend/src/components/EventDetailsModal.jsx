import { useState } from 'react';
import { X, MapPin, Calendar, Users, Share2, Check } from 'lucide-react';
import { formatDateTime } from '../utils/formatDate';
import { getEventBanner } from '../utils/eventMedia';

export default function EventDetailsModal({ event, onClose, onBook }) {
  const [copied, setCopied] = useState(false);
  if (!event) return null;

  const eventDate = new Date(event.date_time);
  const hasStarted = eventDate <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;

  const handleShare = () => {
    navigator.clipboard.writeText(`${event.name} at ${event.venue} — ${window.location.origin}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200">
        <div className="relative h-52 bg-zinc-900">
          <img
            src={getEventBanner(event)}
            alt={event.name}
            className="w-full h-full object-cover opacity-90"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-zinc-950/70 text-white flex items-center justify-center hover:bg-zinc-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="absolute bottom-3 left-4 px-2.5 py-1 rounded bg-zinc-950/80 text-white text-xs font-bold uppercase tracking-wider">
            {event.category}
          </span>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="font-mono text-xs text-rose-600 font-semibold">{event.event_code}</span>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              {copied ? 'Copied Link' : 'Share'}
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-zinc-950 mb-4">{event.name}</h2>

          <div className="space-y-2.5 text-sm text-zinc-700 bg-[#FAF9F6] p-4 rounded-xl border border-zinc-200 mb-5">
            <p className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{event.venue}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formatDateTime(event.date_time)}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-semibold">
                {isSoldOut ? 'Sold Out' : `${event.seats_available} seats currently available`}
              </span>
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="text-xs font-mono uppercase text-zinc-400 block">Price per ticket</span>
              <span className="text-2xl font-extrabold text-zinc-950 tabular-nums">
                ₹{event.ticket_price}
              </span>
            </div>

            <button
              disabled={isDisabled}
              onClick={() => {
                onClose();
                onBook(event);
              }}
              className="px-6 py-3 rounded-lg font-bold text-sm bg-rose-600 text-white hover:bg-rose-700 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition cursor-pointer"
            >
              {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Proceed to Book'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}