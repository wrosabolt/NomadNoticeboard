'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Globe,
  Users,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Loader2,
  Lock,
  AlertCircle,
} from 'lucide-react';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  EventType,
  EVENT_TYPE_LABELS,
  EVENT_TYPE_DESCRIPTIONS,
  NomadEventWithDetails,
} from '../types/database.types';

interface Props {
  eventId: string;
}

function formatRange(start: string, end: string | null): string {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;

  const dateOpts: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  };
  const timeOpts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };

  const startDateStr = startDate.toLocaleDateString(undefined, dateOpts);
  const startTimeStr = startDate.toLocaleTimeString(undefined, timeOpts);
  if (!endDate) return `${startDateStr} • ${startTimeStr}`;

  const sameDay = startDate.toDateString() === endDate.toDateString();
  const endTimeStr = endDate.toLocaleTimeString(undefined, timeOpts);
  if (sameDay) return `${startDateStr} • ${startTimeStr} – ${endTimeStr}`;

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
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-sans ${colour}`}>
      <Icon className="w-4 h-4" />
      {EVENT_TYPE_LABELS[type]}
    </span>
  );
}

export default function EventDetailClient({ eventId }: Props) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [event, setEvent] = useState<NomadEventWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    let cancelled = false;
    async function loadEvent() {
      try {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await supabase
          .from('events')
          .select(`
            *,
            profiles:author_id (
              id,
              email,
              username,
              full_name,
              avatar_url,
              specialty
            )
          `)
          .eq('id', eventId)
          .eq('is_active', true)
          .maybeSingle();

        if (cancelled) return;

        if (fetchError) throw fetchError;
        if (!data) {
          setError('Event not found or no longer available.');
          setEvent(null);
        } else {
          setEvent(data as NomadEventWithDetails);
        }
      } catch (err) {
        if (cancelled) return;
        console.error('Error loading event:', err);
        setError(err instanceof Error ? err.message : 'Failed to load event.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (user) loadEvent();

    return () => {
      cancelled = true;
    };
  }, [eventId, user]);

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
          <Lock className="w-10 h-10 text-green-400 mx-auto mb-3" />
          <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-gray-400">Please sign in to view this event</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <button
          onClick={() => router.push('/events')}
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm font-sans mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to events</span>
        </button>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
          </div>
        ) : error || !event ? (
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <div>
              <p className="text-red-300 font-medium font-sans">Couldn&apos;t load this event</p>
              <p className="text-red-400 text-sm mt-1">{error ?? 'Unknown error'}</p>
            </div>
          </div>
        ) : (
          <article className="space-y-8">
            <div className="rounded-2xl overflow-hidden border border-gray-800 bg-gray-900/40">
              {event.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.images[0]} alt={event.title} className="w-full max-h-[420px] object-cover" />
              ) : (
                <div className="aspect-[16/9] bg-gray-800 flex items-center justify-center text-gray-600">
                  <Calendar className="w-16 h-16" />
                </div>
              )}
            </div>

            <header className="space-y-3">
              <TypeBadge type={event.type} />
              <h1 className="text-3xl sm:text-4xl font-heading font-bold text-white leading-tight">
                {event.title}
              </h1>
              <p className="text-gray-400 text-sm font-sans">
                {EVENT_TYPE_DESCRIPTIONS[event.type]}
              </p>
            </header>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 flex items-start gap-3">
                <Clock className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 font-sans uppercase tracking-wide mb-1">When</p>
                  <p className="text-white font-sans">{formatRange(event.start_at, event.end_at)}</p>
                </div>
              </div>
              <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-4 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 font-sans uppercase tracking-wide mb-1">Where</p>
                  <p className="text-white font-sans">
                    {event.city}, {event.country}
                  </p>
                  {event.venue_name && (
                    <p className="text-gray-400 text-sm font-sans mt-1">{event.venue_name}</p>
                  )}
                  {event.venue_address && (
                    <p className="text-gray-400 text-sm font-sans">{event.venue_address}</p>
                  )}
                </div>
              </div>
            </section>

            {event.type === 'online_meetup' && event.online_url && (
              <section className="bg-cyan-900/20 border border-cyan-500/30 rounded-xl p-5">
                <p className="text-xs text-cyan-300 font-sans uppercase tracking-wide mb-2">
                  Join online
                </p>
                {event.online_platform && (
                  <p className="text-cyan-200 font-sans mb-3">
                    Platform: <strong>{event.online_platform}</strong>
                  </p>
                )}
                <a
                  href={event.online_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-sans font-medium rounded-lg shadow-lg shadow-cyan-500/30 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Meeting Link</span>
                </a>
                <p className="text-xs text-cyan-300/70 font-sans mt-2">
                  Opens in a new tab.
                </p>
              </section>
            )}

            <section>
              <h2 className="text-xl font-heading font-bold text-white mb-3">About this event</h2>
              <p className="text-gray-300 font-sans whitespace-pre-wrap leading-relaxed">
                {event.description}
              </p>
            </section>

            <section className="bg-gray-900/50 border border-gray-800 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-heading font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-green-400" />
                Hosted by {event.profiles?.full_name || event.profiles?.username || 'the host'}
              </h3>
              {event.profiles?.specialty && (
                <p className="text-gray-400 text-sm font-sans">{event.profiles.specialty}</p>
              )}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {event.contact_email && (
                  <a
                    href={`mailto:${event.contact_email}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-sans rounded-lg"
                  >
                    <Mail className="w-4 h-4" />
                    <span>{event.contact_email}</span>
                  </a>
                )}
                {event.contact_phone && (
                  <a
                    href={`tel:${event.contact_phone}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 text-sm font-sans rounded-lg"
                  >
                    <Phone className="w-4 h-4" />
                    <span>{event.contact_phone}</span>
                  </a>
                )}
              </div>
            </section>
          </article>
        )}
      </main>
    </div>
  );
}
