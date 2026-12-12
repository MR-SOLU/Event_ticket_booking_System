import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import api from '../api/client';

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
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalCategory =
      selectedCategory === 'other' ? customCategory.trim().toLowerCase() : selectedCategory;

    if (!finalCategory) {
      setError('Please enter a custom category name.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        event_code: form.event_code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: finalCategory,
        date_time: new Date(form.date_time).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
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
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {isEdit ? 'Edit Event Details' : 'Create New Event'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Event Code</label>
              <input
                type="text"
                required
                placeholder="EVT-2026"
                value={form.event_code}
                onChange={(e) => setForm({ ...form, event_code: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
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
              <label className="block text-xs font-semibold text-indigo-700 mb-1">
                Custom Category Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Standup Comedy, Food Festival, Expo"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                className="w-full px-3 py-2 border border-indigo-300 bg-indigo-50/40 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Event Name</label>
            <input
              type="text"
              required
              placeholder="Bengaluru Tech Summit"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Venue</label>
            <input
              type="text"
              required
              placeholder="BIEC, Bengaluru"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.date_time}
              onChange={(e) => setForm({ ...form, date_time: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Ticket Price (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seats Available</label>
              <input
                type="number"
                min="0"
                required
                value={form.seats_available}
                onChange={(e) => setForm({ ...form, seats_available: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 shadow-sm cursor-pointer"
            >
              {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}