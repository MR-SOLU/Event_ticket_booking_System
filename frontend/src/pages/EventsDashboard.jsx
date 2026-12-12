import { useEffect, useState } from 'react';
import { Search, Plus, MapPin, Calendar, Users, Pencil, Trash2, PlusCircle } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import BookingModal from '../components/BookingModal';
import EventFormModal from '../components/EventFormModal';

export default function EventsDashboard() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookingEvent, setSelectedBookingEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    start_date: '',
    end_date: '',
    min_price: '',
    max_price: '',
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.name) params.name = filters.name;
      if (filters.venue) params.venue = filters.venue;
      if (filters.category) params.category = filters.category;
      if (filters.start_date) params.start_date = new Date(filters.start_date).toISOString();
      if (filters.end_date) params.end_date = new Date(filters.end_date).toISOString();
      if (filters.min_price !== '') params.min_price = filters.min_price;
      if (filters.max_price !== '') params.max_price = filters.max_price;

      const hasFilters = Object.keys(params).length > 0;
      const res = hasFilters
        ? await api.get('/events/search', { params })
        : await api.get('/events');
      setEvents(res.data);
    } catch (err) {
      console.error('Failed to fetch events', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  const handleResetFilters = () => {
    setFilters({ name: '', venue: '', category: '', start_date: '', end_date: '', min_price: '', max_price: '' });
    setTimeout(() => {
      api.get('/events').then((res) => setEvents(res.data));
    }, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event permanently?')) return;
    await api.delete(`/events/${id}`);
    fetchEvents();
  };

  const handleAddSeats = async (id) => {
    const input = window.prompt('How many seats would you like to add?', '25');
    const seats = Number(input);
    if (!seats || seats < 1 || !Number.isInteger(seats)) return;
    await api.post(`/events/${id}/add-seats`, { seats });
    fetchEvents();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="text-sm text-slate-500">Discover concerts, conferences, sports & theatre</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Event
          </button>
        )}
      </div>

      {/* Search & Multi-Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <input
          type="text"
          placeholder="Search event name..."
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="text"
          placeholder="Filter by venue..."
          value={filters.venue}
          onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
        >
          <option value="">All Categories</option>
          <option value="concert">Concert</option>
          <option value="conference">Conference</option>
          <option value="sports">Sports</option>
          <option value="theatre">Theatre</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Min ₹"
            value={filters.min_price}
            onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
            className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            type="number"
            placeholder="Max ₹"
            value={filters.max_price}
            onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
            className="w-1/2 px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>
        <input
          type="date"
          value={filters.start_date}
          onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <input
          type="date"
          value={filters.end_date}
          onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <div className="sm:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Search & Filter
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Events Grid */}
      {loading ? (
        <p className="text-center text-slate-500 py-12">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-600 font-medium">No events found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => {
            const hasStarted = new Date(event.date_time) <= new Date();
            const isSoldOut = event.seats_available <= 0;
            const isDisabled = hasStarted || isSoldOut;

            return (
              <div
                key={event.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase bg-indigo-50 text-indigo-700">
                      {event.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400">{event.event_code}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 mb-2">{event.name}</h2>

                  <div className="space-y-1.5 text-sm text-slate-600 mb-4">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      {event.venue}
                    </p>
                    <p className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      {new Date(event.date_time).toLocaleString()}
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className={isSoldOut ? 'text-rose-600 font-semibold' : ''}>
                        {isSoldOut ? 'Sold Out' : `${event.seats_available} seats available`}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-xs text-slate-400 block">Ticket Price</span>
                      <span className="text-xl font-bold text-slate-900">₹{event.ticket_price}</span>
                    </div>

                    <button
                      disabled={isDisabled}
                      onClick={() => setSelectedBookingEvent(event)}
                      className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                      {hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => handleAddSeats(event.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> +Seats
                      </button>
                      <button
                        onClick={() => setEditingEvent(event)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedBookingEvent && (
        <BookingModal
          event={selectedBookingEvent}
          onClose={() => setSelectedBookingEvent(null)}
          onSuccess={fetchEvents}
        />
      )}

      {(showCreateModal || editingEvent) && (
        <EventFormModal
          existingEvent={editingEvent}
          onClose={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
          }}
          onSuccess={fetchEvents}
        />
      )}
    </div>
  );
}