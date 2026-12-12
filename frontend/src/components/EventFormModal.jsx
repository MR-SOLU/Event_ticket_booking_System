import { useState } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import api from '../api/client';
import { getEventBanner } from '../utils/eventMedia';

const PRESET_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'workshop', 'hackathon'];

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export default function EventFormModal({ existingEvent, onClose, onSuccess }) {
  const isEdit = Boolean(existingEvent);
  const initialCat = existingEvent?.category?.toLowerCase() || 'conference';
  const isInitialCustom = Boolean(existingEvent) && !PRESET_CATEGORIES.includes(initialCat);

  const [selectedCategory, setSelectedCategory] = useState(isInitialCustom ? 'other' : initialCat);
  const [customCategory, setCustomCategory] = useState(isInitialCustom ? existingEvent.category : '');

  const [form, setForm] = useState({
    event_code: existingEvent?.event_code || '',
    name: existingEvent?.name || '',
    venue: existingEvent?.venue || '',
    date_time: toLocalDateTimeInput(existingEvent?.date_time),
    ticket_price: existingEvent?.ticket_price ?? '',
    seats_available: existingEvent?.seats_available ?? '',
    image_url: existingEvent?.image_url || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const activeCategory =
    selectedCategory === 'other' ? customCategory.trim().toLowerCase() : selectedCategory;

  const previewUrl = getEventBanner({ image_url: form.image_url, category: activeCategory });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!activeCategory) {
      setError('Please enter a custom category name.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        event_code: form.event_code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: activeCategory,
        date_time: new Date(form.date_time).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
        image_url: form.image_url.trim() || null,
      };
      if (isEdit) {
        await api.put(`/events/${existingEvent.id}`, payload);
      } else {
        await api.post('/events', payload);
      }
      onSuccess();
      onClose();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Failed to save event. Check all fields.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl border border-zinc-200">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-200 mb-4">
          <h3 className="text-lg font-extrabold text-zinc-950">
            {isEdit ? 'Edit Event' : 'Create New Event'}
          </h3>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Cover Preview */}
        <div className="relative h-28 rounded-xl overflow-hidden bg-zinc-900 mb-4 border border-zinc-200">
          <img src={previewUrl} alt="Event preview" className="w-full h-full object-cover opacity-85" />
          <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded bg-zinc-950/75 text-white text-[10px] font-mono uppercase">
            Cover Preview ({form.image_url ? 'Custom URL' : 'Auto Category Banner'})
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
                Event Code
              </label>
              <input
                type="text"
                required
                placeholder="EVT-2026"
                value={form.event_code}
                onChange={(e) => setForm({ ...form, event_code: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm bg-white"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
                <option value="workshop">Workshop</option>
                <option value="hackathon">Hackathon</option>
                <option value="other">+ Custom Category...</option>
              </select>
            </div>
          </div>

          {selectedCategory === 'other' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
                Custom Category Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Standup Comedy, Food Festival"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="w-full px-3 py-2 border border-rose-300 bg-rose-50/30 rounded-lg text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
              Event Name
            </label>
            <input
              type="text"
              required
              placeholder="Bengaluru Tech Summit"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
              Venue
            </label>
            <input
              type="text"
              required
              placeholder="BIEC, Bengaluru"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
              Banner Image URL <span className="text-zinc-400 font-normal">(Optional)</span>
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full pl-9 pr-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
              Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={form.date_time}
              onChange={(e) => setForm({ ...form, date_time: e.target.value })}
              className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
                Ticket Price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1">
                Seats Available
              </label>
              <input
                type="number"
                min="0"
                required
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
                className="w-full px-3 py-2 border border-zinc-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-3">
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
              {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}