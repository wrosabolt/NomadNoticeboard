'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Calendar,
  Trash2,
  User,
  MapPin,
  Globe,
  Users,
  Mail,
  Phone,
  ExternalLink,
} from 'lucide-react';
import {
  EventType,
  EVENT_TYPE_LABELS,
  NomadEventWithDetails,
} from '@/types/database.types';

const TYPE_FILTERS: { value: EventType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Events' },
  { value: 'online_meetup', label: 'Online Meetups' },
  { value: 'in_person_meetup', label: 'In-Person Meetups' },
  { value: 'local_event', label: 'Local Events' },
];

function formatRange(startIso: string, endIso: string | null): string {
  const start = new Date(startIso);
  const end = endIso ? new Date(endIso) : null;
  const dateOpts: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  };
  const timeOpts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
  const startStr = `${start.toLocaleDateString(undefined, dateOpts)} ${start.toLocaleTimeString(undefined, timeOpts)}`;
  if (!end) return startStr;
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    return `${startStr} – ${end.toLocaleTimeString(undefined, timeOpts)}`;
  }
  return `${startStr} → ${end.toLocaleDateString(undefined, dateOpts)}`;
}

function isPast(event: NomadEventWithDetails): boolean {
  const finishIso = event.end_at ?? event.start_at;
  return new Date(finishIso).getTime() < Date.now();
}

function TypeBadge({ type }: { type: EventType }) {
  const Icon = type === 'online_meetup' ? Globe : type === 'in_person_meetup' ? Users : Calendar;
  const colour =
    type === 'online_meetup'
      ? 'bg-cyan-100 text-cyan-800'
      : type === 'in_person_meetup'
      ? 'bg-purple-100 text-purple-800'
      : 'bg-emerald-100 text-emerald-800';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colour}`}>
      <Icon size={12} />
      {EVENT_TYPE_LABELS[type]}
    </span>
  );
}

export default function EventsManagement() {
  const [events, setEvents] = useState<NomadEventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventType | 'all'>('all');
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          profiles:author_id (
            id,
            email,
            username,
            full_name,
            avatar_url
          )
        `)
        .order('start_at', { ascending: false });

      if (error) throw error;
      setEvents((data || []) as NomadEventWithDetails[]);
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!confirm('Delete this event? This action cannot be undone.')) return;
    try {
      const { error } = await supabase.from('events').delete().eq('id', id);
      if (error) throw error;
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Failed to delete event');
    }
  };

  const filtered = useMemo(() => {
    let result = events;

    if (typeFilter !== 'all') {
      result = result.filter((e) => e.type === typeFilter);
    }

    if (!showPast) {
      result = result.filter((e) => !isPast(e));
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q) ||
          (e.venue_name?.toLowerCase().includes(q) ?? false)
      );
    }

    return result;
  }, [events, typeFilter, searchTerm, showPast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search events by title, description, city, country, or venue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as EventType | 'all')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {TYPE_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-gray-700 px-3 cursor-pointer">
            <input
              type="checkbox"
              checked={showPast}
              onChange={(e) => setShowPast(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300"
            />
            Include past events
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((event) => {
          const past = isPast(event);
          return (
            <div
              key={event.id}
              className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow ${
                past ? 'opacity-70' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-4 gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <TypeBadge type={event.type} />
                    {past && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700">
                        Past
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">{event.title}</h3>
                  <p className="text-sm text-gray-700 line-clamp-2">{event.description}</p>
                </div>
                <button
                  onClick={() => deleteEvent(event.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                  title="Delete event"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <Calendar size={16} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">{formatRange(event.start_at, event.end_at)}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin size={16} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">
                    {event.city}, {event.country}
                    {event.venue_name ? ` • ${event.venue_name}` : ''}
                  </span>
                </div>

                {event.type === 'online_meetup' && event.online_url && (
                  <a
                    href={event.online_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 truncate"
                  >
                    <ExternalLink size={16} className="flex-shrink-0" />
                    <span className="truncate">{event.online_platform || 'Meeting link'}</span>
                  </a>
                )}

                <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                  {event.contact_email && (
                    <a
                      href={`mailto:${event.contact_email}`}
                      className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900"
                    >
                      <Mail size={14} />
                      <span>{event.contact_email}</span>
                    </a>
                  )}
                  {event.contact_phone && (
                    <a
                      href={`tel:${event.contact_phone}`}
                      className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900"
                    >
                      <Phone size={14} />
                      <span>{event.contact_phone}</span>
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <User size={14} />
                    <span>{event.profiles?.username || event.profiles?.email || 'Unknown'}</span>
                  </div>
                  <span>Created {new Date(event.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Calendar className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-500">
            {events.length === 0
              ? 'No events have been created yet.'
              : 'No events match your filters.'}
          </p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Showing:</strong> {filtered.length} of {events.length} events
          {!showPast && events.some(isPast) && ' (past events hidden)'}
        </p>
        <p className="text-xs text-blue-700 mt-1">
          Events are auto-deleted 24 hours after their finish time by a daily cleanup job.
        </p>
      </div>
    </div>
  );
}
