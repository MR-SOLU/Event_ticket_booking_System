import { useEffect, useState } from 'react';
import {
  Plus,
  MapPin,
  Calendar,
  Users,
  Pencil,
  Trash2,
  PlusCircle,
  SlidersHorizontal,
  ClipboardList,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { getEventBanner } from '../utils/eventMedia';
import BookingModal from '../components/BookingModal';
import EventFormModal from '../components/EventFormModal';
import EventDetailsModal from '../components/EventDetailsModal';
import AdminManifestModal from '../components/AdminManifestModal';
import TicketPassModal from '../components/TicketPassModal';

const QUICK_CATEGORIES = ['all', 'concert', 'conference', 'sports', 'theatre', 'workshop'];

export default function EventsDashboard() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('date');

  const [selectedBookingEvent, setSelectedBookingEvent] = useState(null);
  const [detailEvent, setDetailEvent] = useState(null);
  const [manifestEvent, setManifestEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activePassBooking, setActivePassBooking] = useState(null);

  const [filters, setFilters] = useState({
    name: '',
    venue: '',
    category: '',
    start_date: '',
    end_date: '',
    min_price: '',
    max_price: '',
  });

  const fetchEvents = async (overrideFilters = filters) => {
    setLoading(true);
    try {
      const params = {};
      if (overrideFilters.name) params.name = overrideFilters.name;
      if (overrideFilters.venue) params.venue = overrideFilters.venue;
      if (overrideFilters.category) params.category = overrideFilters.category;
      if (overrideFilters.start_date) params.start_date = new Date(overrideFilters.start_date).toISOString();
      if (overrideFilters.end_date) params.end_date = new Date(`${overrideFilters.end_date}T23:59:59`).toISOString();
      if (overrideFilters.min_price !== '') params.min_price = overrideFilters.min_price;
      if (overrideFilters.max_price !== '') params.max_price = overrideFilters.max_price;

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

  const handleCategoryTab = (cat) => {
    const nextCategory = cat === 'all' ? '' : cat;
    const updated = { ...filters, category: nextCategory };
    setFilters(updated);
    fetchEvents(updated);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents();
  };

  const handleResetFilters = () => {
    const cleared = { name: '', venue: '', category: '', start_date: '', end_date: '', min_price: '', max_price: '' };
    setFilters(cleared);
    fetchEvents(cleared);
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

  const sortedEvents = [...events].sort((a, b) => {
    if (sortBy === 'price_asc') return a.ticket_price - b.ticket_price;
    if (sortBy === 'price_desc') return b.ticket_price - a.ticket_price;
    return new Date(a.date_time) - new Date(b.date_time);
  });

  const totalSeatsRemaining = events.reduce((acc, e) => acc + e.seats_available, 0);
  const soldOutCount = events.filter((e) => e.seats_available <= 0).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-zinc-200 mb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-rose-600 font-semibold mb-1">
            Now Booking
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">Upcoming Events</h1>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs font-bold uppercase tracking-wider text-zinc-700 outline-none cursor-pointer"
          >
            <option value="date">Sort: Soonest Date</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          {isAdmin && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 text-white rounded-lg font-semibold text-sm hover:bg-zinc-800 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          )}
        </div>
      </div>

      {/* Organizer Quick Summary Strip */}
      {isAdmin && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Listed Events</span>
            <span className="text-2xl font-extrabold text-zinc-950 tabular-nums">{events.length}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Available Inventory</span>
            <span className="text-2xl font-extrabold text-zinc-950 tabular-nums">
              {totalSeatsRemaining} seats
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-zinc-200">
            <span className="text-[11px] font-mono uppercase text-zinc-500 block">Sold Out Shows</span>
            <span className="text-2xl font-extrabold text-rose-600 tabular-nums">{soldOutCount}</span>
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5">
        {QUICK_CATEGORIES.map((cat) => {
          const isActive = (cat === 'all' && !filters.category) || filters.category.toLowerCase() === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryTab(cat)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-rose-600 text-white'
                  : 'bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Panel */}
      <form
        onSubmit={handleSearch}
        className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Event Name
          </label>
          <input
            type="text"
            placeholder="Search by title..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Venue
          </label>
          <input
            type="text"
            placeholder="City or auditorium..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Category
          </label>
          <input
            type="text"
            list="category-options"
            placeholder="Any category..."
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
          />
          <datalist id="category-options">
            <option value="concert" />
            <option value="conference" />
            <option value="sports" />
            <option value="theatre" />
            <option value="workshop" />
            <option value="hackathon" />
          </datalist>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            Price Range (₹)
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Min"
              value={filters.min_price}
              onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
              className="w-1/2 px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
            />
            <input
              type="number"
              placeholder="Max"
              value={filters.max_price}
              onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
              className="w-1/2 px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
            className="w-full px-3 py-2 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm focus:bg-white focus:border-zinc-950 outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex items-end gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-2 py-2 bg-zinc-950 text-white rounded-lg text-sm font-semibold hover:bg-zinc-800 transition cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Apply Filters
          </button>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-4 py-2 border border-zinc-300 rounded-lg text-sm font-semibold text-zinc-700 hover:bg-zinc-100 transition cursor-pointer"
          >
            Clear
          </button>
        </div>
      </form>

      {/* Events Grid */}
      {loading ? (
        <div className="text-center py-16 text-sm text-zinc-500">Loading schedule...</div>
      ) : sortedEvents.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-zinc-200">
          <p className="text-zinc-800 font-semibold">No events match your current filters.</p>
          <button
            onClick={handleResetFilters}
            className="mt-3 text-sm font-bold text-rose-600 underline underline-offset-4 cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedEvents.map((event) => {
            const eventDate = new Date(event.date_time);
            const hasStarted = eventDate <= new Date();
            const isSoldOut = event.seats_available <= 0;
            const isLowSeats = !isSoldOut && event.seats_available < 10;
            const isDisabled = hasStarted || isSoldOut;

            const monthLabel = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
            const dayLabel = eventDate.getDate();

            return (
              <div
                key={event.id}
                className="bg-white rounded-xl border border-zinc-200 overflow-hidden flex flex-col justify-between hover:border-zinc-400 transition-all group"
              >
                <div>
                  {/* Event Cover Image */}
                  <div
                    onClick={() => setDetailEvent(event)}
                    className="relative h-44 bg-zinc-900 overflow-hidden cursor-pointer"
                  >
                    <img
                      src={getEventBanner(event)}
                      alt={event.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent" />

                    <span className="absolute top-3 left-3 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider bg-zinc-950/85 text-white rounded">
                      {event.category}
                    </span>

                    <div className="absolute top-3 right-3 text-center bg-white rounded-lg px-2.5 py-1 shadow-sm">
                      <span className="block text-[10px] font-bold tracking-wider text-rose-600">
                        {monthLabel}
                      </span>
                      <span className="block text-base font-extrabold text-zinc-950 leading-tight tabular-nums">
                        {dayLabel}
                      </span>
                    </div>

                    <span className="absolute bottom-2.5 left-3 font-mono text-[11px] text-zinc-200">
                      {event.event_code}
                    </span>

                    {isLowSeats && (
                      <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-amber-400 text-zinc-950 text-[10px] font-extrabold uppercase">
                        Only {event.seats_available} left
                      </span>
                    )}
                  </div>

                  {/* Ticket Body */}
                  <div className="p-5">
                    <h2
                      onClick={() => setDetailEvent(event)}
                      className="text-lg font-extrabold text-zinc-950 tracking-tight mb-3 leading-snug hover:text-rose-600 cursor-pointer"
                    >
                      {event.name}
                    </h2>

                    <div className="space-y-1.5 text-sm text-zinc-600">
                      <p className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span>
                          {eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} •{' '}
                          {eventDate.toLocaleDateString()}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span className={isSoldOut ? 'text-rose-600 font-bold' : 'text-zinc-700 font-medium'}>
                          {isSoldOut ? 'Sold out' : `${event.seats_available} seats remaining`}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Perforated Ticket Stub Footer */}
                <div className="border-t border-dashed border-zinc-300 bg-[#FAF9F6]/60 px-5 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 block">
                        Admit One
                      </span>
                      <span className="text-xl font-extrabold text-zinc-950 tabular-nums">
                        ₹{event.ticket_price}
                      </span>
                    </div>

                    <button
                      disabled={isDisabled}
                      onClick={() => setSelectedBookingEvent(event)}
                      className="px-5 py-2.5 rounded-lg font-bold text-sm bg-rose-600 text-white hover:bg-rose-700 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed transition cursor-pointer"
                    >
                      {hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Get Tickets'}
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="flex flex-wrap items-center justify-end gap-1.5 mt-3 pt-3 border-t border-zinc-200">
                      <button
                        onClick={() => setManifestEvent(event)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 cursor-pointer"
                      >
                        <ClipboardList className="w-3.5 h-3.5" /> Manifest
                      </button>
                      <button
                        onClick={() => handleAddSeats(event.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" /> +Seats
                      </button>
                      <button
                        onClick={() => setEditingEvent(event)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-white text-zinc-700 border border-zinc-300 hover:bg-zinc-100 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 cursor-pointer"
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
          onViewTicket={(booking) => setActivePassBooking(booking)}
        />
      )}

      {detailEvent && (
        <EventDetailsModal
          event={detailEvent}
          onClose={() => setDetailEvent(null)}
          onBook={(ev) => setSelectedBookingEvent(ev)}
        />
      )}

      {manifestEvent && (
        <AdminManifestModal event={manifestEvent} onClose={() => setManifestEvent(null)} />
      )}

      {activePassBooking && (
        <TicketPassModal booking={activePassBooking} onClose={() => setActivePassBooking(null)} />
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