'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Globe,
  Users,
  MapPin,
  Loader2,
  Lock,
  Plus,
  Search,
  AlertCircle,
} from 'lucide-react';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import { useEvents } from '../hooks/useEvents';
import {
  EventType,
  EVENT_TYPE_LABELS,
  NomadEventWithDetails,
} from '../types/database.types';

const TYPE_FILTERS: { value: EventType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Events' },
  { value: 'online_meetup', label: 'Online Meetups' },
  { value: 'in_person_meetup', label: 'In-Person Meetups' },
  { value: 'local_event', label: 'Local Events' },
];

function formatRange(start: string, end: string | null): string {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;

  const dateOpts: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const timeOpts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
  };

  const startDateStr = startDate.toLocaleDateString(undefined, dateOpts);
  const startTimeStr = startDate.toLocaleTimeString(undefined, timeOpts);

  if (!endDate) {
    return `${startDateStr} • ${startTimeStr}`;
  }

  const sameDay = startDate.toDateString() === endDate.toDateString();
  const endTimeStr = endDate.toLocaleTimeString(undefined, timeOpts);
  if (sameDay) {
    return `${startDateStr} • ${startTimeStr} – ${endTimeStr}`;
  }
  const endDateStr = endDate.toLocaleDateString(undefined, dateOpts);
  return `${startDateStr} ${startTimeStr} → ${endDateStr} ${endTimeStr}`;
}

function TypeBadge({ type }: { type: EventType }) {
  const Icon = type === 'online_meetup' ? Globe : type === 'in_person_meetup' ? Users : Calendar;
  const colour =
    type === 'online_meetup'
      ? 'bg-cyan-900/30 border-cyan-500/40 text-cyan-300'
      : type === 'in_person_meetup'
      ? 'bg-purple-900/30 border-purple-500/40 text-purple-300'
      : 'bg-green-900/30 border-green-500/40 text-green-300';
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-sans ${colour}`}>
      <Icon className="w-3.5 h-3.5" />
      {EVENT_TYPE_LABELS[type]}
    </span>
  );
}

function EventCard({ event }: { event: NomadEventWithDetails }) {
  const cover = event.images?.[0];
  return (
    <Link
      href={`/events/${event.id}`}
      className="block bg-gray-900/60 border border-gray-800 hover:border-green-500/60 rounded-2xl overflow-hidden transition-all duration-200 hover:scale-[1.01] hover:shadow-xl hover:shadow-green-900/30"
    >
      <div className="aspect-[16/9] bg-gray-800 relative overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            <Calendar className="w-12 h-12" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <TypeBadge type={event.type} />
        </div>
      </div>
      <div className="p-5 space-y-3">
        <h3 className="text-lg sm:text-xl font-heading font-bold text-white line-clamp-2">{event.title}</h3>
        <div className="flex items-center gap-2 text-gray-300 text-sm font-sans">
          <Clock className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span className="truncate">{formatRange(event.start_at, event.end_at)}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-300 text-sm font-sans">
          <MapPin className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span className="truncate">
            {event.city}, {event.country}
            {event.venue_name ? ` • ${event.venue_name}` : ''}
          </span>
        </div>
        <p className="text-gray-400 text-sm font-sans line-clamp-2">{event.description}</p>
      </div>
    </Link>
  );
}

export default function EventsClient() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [typeFilter, setTypeFilter] = useState<EventType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');

  const { events, loading, error } = useEvents({
    searchQuery: activeSearch,
    type: typeFilter,
    upcomingOnly: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery.trim());
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600/20 border border-green-500/30 rounded-full mb-4">
            <Lock className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-gray-400">Please sign in to browse events</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-600/20 border border-green-500/30 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-green-400" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-heading font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
                Events &amp; Meetups
              </h1>
            </div>
            <p className="text-gray-400 font-sans">
              Upcoming online meetups, in-person catch-ups, and local events for the nomad community.
            </p>
          </div>
          <button
            onClick={() => router.push('/create-event')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white font-sans font-medium rounded-lg shadow-lg shadow-green-500/30 transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Create an Event</span>
          </button>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, city, or country..."
              className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 bg-gray-800 hover:bg-gray-700 text-white font-sans rounded-lg transition-colors"
          >
            Search
          </button>
        </form>

        {/* Type filter */}
        <div className="flex flex-wrap gap-2">
          {TYPE_FILTERS.map((opt) => {
            const isActive = typeFilter === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => setTypeFilter(opt.value)}
                className={`px-4 py-2 rounded-full text-sm font-sans transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg shadow-green-500/30'
                    : 'bg-gray-900/60 border border-gray-700 text-gray-300 hover:border-green-500/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <div>
              <p className="text-red-300 font-medium font-sans">Couldn&apos;t load events</p>
              <p className="text-red-400 text-sm mt-1">{error}</p>
            </div>
          </div>
        ) : events.length === 0 ? (
          <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-12 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-green-600/20 border border-green-500/30 rounded-full mb-4">
              <Calendar className="w-7 h-7 text-green-400" />
            </div>
            <h3 className="text-xl font-heading font-bold text-white mb-2">No events yet</h3>
            <p className="text-gray-400 font-sans mb-5">
              Be the first to host something for the community.
            </p>
            <button
              onClick={() => router.push('/create-event')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-sans rounded-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Create the first event</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
