'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  MapPin,
  StickyNote,
  Calendar,
  User,
  Clock,
  ArrowRight,
  TrendingUp,
  Globe,
  Users,
} from 'lucide-react';
import { EventType, EVENT_TYPE_LABELS } from '@/types/database.types';

type ActivityKind = 'location' | 'notice' | 'event';

interface ActivityItem {
  id: string;
  kind: ActivityKind;
  title: string;
  snippet: string;
  city: string | null;
  country: string | null;
  image: string | null;
  authorUsername: string | null;
  createdAt: string;
  detailHref: string;
  // Event-specific:
  eventType?: EventType;
}

function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString();
}

function KindBadge({ kind, eventType }: { kind: ActivityKind; eventType?: EventType }) {
  if (kind === 'location') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <MapPin size={12} />
        Location
      </span>
    );
  }
  if (kind === 'notice') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
        <StickyNote size={12} />
        Notice
      </span>
    );
  }
  // Event - sub-badge per type
  const Icon = eventType === 'online_meetup' ? Globe : eventType === 'in_person_meetup' ? Users : Calendar;
  const colour =
    eventType === 'online_meetup'
      ? 'bg-cyan-100 text-cyan-800'
      : eventType === 'in_person_meetup'
      ? 'bg-purple-100 text-purple-800'
      : 'bg-emerald-100 text-emerald-800';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${colour}`}>
      <Icon size={12} />
      {eventType ? EVENT_TYPE_LABELS[eventType] : 'Event'}
    </span>
  );
}

const KIND_FILTERS: { value: ActivityKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All Activity' },
  { value: 'location', label: 'Locations' },
  { value: 'notice', label: 'Notices' },
  { value: 'event', label: 'Events' },
];

export default function RecentActivity() {
  const router = useRouter();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<ActivityKind | 'all'>('all');

  useEffect(() => {
    fetchRecentActivity();
  }, []);

  async function fetchRecentActivity() {
    try {
      setLoading(true);

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoIso = sevenDaysAgo.toISOString();

      const [locationsRes, noticesRes, eventsRes] = await Promise.all([
        supabase
          .from('locations')
          .select(`*, profiles:author_id (username)`)
          .eq('is_active', true)
          .gte('created_at', sevenDaysAgoIso)
          .order('created_at', { ascending: false }),
        supabase
          .from('notice_board')
          .select(`*, profiles(username)`)
          .eq('is_active', true)
          .gte('created_at', sevenDaysAgoIso)
          .order('created_at', { ascending: false }),
        supabase
          .from('events')
          .select(`*, profiles:author_id (username)`)
          .eq('is_active', true)
          .gte('created_at', sevenDaysAgoIso)
          .order('created_at', { ascending: false }),
      ]);

      const locations: ActivityItem[] = (locationsRes.data || []).map((row: any) => ({
        id: row.id,
        kind: 'location',
        title: row.name,
        snippet: row.address || '',
        city: null,
        country: null,
        image: row.images?.[0] || null,
        authorUsername: row.profiles?.username ?? null,
        createdAt: row.created_at,
        detailHref: '/explore',
      }));

      const notices: ActivityItem[] = (noticesRes.data || []).map((row: any) => ({
        id: row.id,
        kind: 'notice',
        title: row.title,
        snippet: row.notice_details || '',
        city: row.city,
        country: row.country,
        image: row.image_urls?.[0] || null,
        authorUsername: row.profiles?.username ?? null,
        createdAt: row.created_at,
        detailHref: `/notice-board/${row.id}`,
      }));

      const events: ActivityItem[] = (eventsRes.data || []).map((row: any) => ({
        id: row.id,
        kind: 'event',
        title: row.title,
        snippet: row.description || '',
        city: row.city,
        country: row.country,
        image: row.images?.[0] || null,
        authorUsername: row.profiles?.username ?? null,
        createdAt: row.created_at,
        detailHref: `/events/${row.id}`,
        eventType: row.type as EventType,
      }));

      const combined = [...locations, ...notices, ...events].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setItems(combined);
    } catch (err) {
      console.error('Error fetching recent activity:', err);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    if (kindFilter === 'all') return items;
    return items.filter((item) => item.kind === kindFilter);
  }, [items, kindFilter]);

  const counts = useMemo(() => {
    return {
      total: items.length,
      location: items.filter((i) => i.kind === 'location').length,
      notice: items.filter((i) => i.kind === 'notice').length,
      event: items.filter((i) => i.kind === 'event').length,
    };
  }, [items]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
          <p className="text-xs text-gray-600 mb-1">Total</p>
          <p className="text-2xl font-bold text-gray-900">{counts.total}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
          <p className="text-xs text-green-700 mb-1">Locations</p>
          <p className="text-2xl font-bold text-green-700">{counts.location}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
          <p className="text-xs text-yellow-700 mb-1">Notices</p>
          <p className="text-2xl font-bold text-yellow-700">{counts.notice}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-3 text-center">
          <p className="text-xs text-emerald-700 mb-1">Events</p>
          <p className="text-2xl font-bold text-emerald-700">{counts.event}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex flex-wrap gap-2">
        {KIND_FILTERS.map((opt) => {
          const isActive = kindFilter === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => setKindFilter(opt.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Feed */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <TrendingUp className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-500">
            {items.length === 0
              ? 'No activity in the last 7 days.'
              : 'No items match this filter.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 divide-y divide-gray-100">
          {filtered.map((item) => (
            <Link
              key={`${item.kind}-${item.id}`}
              href={item.detailHref}
              className="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors group"
            >
              {/* Thumbnail or icon placeholder */}
              <div className="flex-shrink-0">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                    {item.kind === 'location' ? (
                      <MapPin size={24} />
                    ) : item.kind === 'notice' ? (
                      <StickyNote size={24} />
                    ) : (
                      <Calendar size={24} />
                    )}
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <KindBadge kind={item.kind} eventType={item.eventType} />
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
                <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-1">{item.snippet}</p>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                  {item.authorUsername && (
                    <span className="inline-flex items-center gap-1">
                      <User size={12} />
                      {item.authorUsername}
                    </span>
                  )}
                  {(item.city || item.country) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {[item.city, item.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                </div>
              </div>

              {/* Arrow */}
              <div className="flex-shrink-0 self-center text-gray-400 group-hover:text-blue-600 transition-colors">
                <ArrowRight size={18} />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Footer note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          Showing all activity from the last 7 days. Click any item to view its public detail page.
        </p>
        <p className="text-xs text-blue-700 mt-1">
          To moderate items, use the type-specific admin pages in the sidebar (Locations, Notice Board, Events).
        </p>
      </div>
    </div>
  );
}
