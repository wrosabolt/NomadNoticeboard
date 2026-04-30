import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { NomadEventWithDetails, EventType } from '../types/database.types';

export interface UseEventsOptions {
  searchQuery?: string;
  type?: EventType | 'all';
  /**
   * If true (default), only events whose start time is in the future, plus any
   * still-running events whose end time hasn't passed, are returned.
   * Set to false to include past events too (e.g. for an "all events" admin view).
   */
  upcomingOnly?: boolean;
}

export function useEvents({
  searchQuery = '',
  type = 'all',
  upcomingOnly = true,
}: UseEventsOptions = {}) {
  const [events, setEvents] = useState<NomadEventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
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
        .eq('is_active', true)
        .order('start_at', { ascending: true });

      if (type !== 'all') {
        query = query.eq('type', type);
      }

      if (upcomingOnly) {
        // Show events that haven't ended yet. If there is no end_at, treat
        // start_at as the cutoff (a one-off event remains visible until its
        // start time has passed).
        const nowIso = new Date().toISOString();
        query = query.or(`end_at.gte.${nowIso},and(end_at.is.null,start_at.gte.${nowIso})`);
      }

      if (searchQuery) {
        query = query.or(
          `title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,city.ilike.%${searchQuery}%,country.ilike.%${searchQuery}%`
        );
      }

      const { data: eventsData, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*');

      const categoryMap = new Map((categoriesData || []).map(cat => [cat.id, cat]));

      const formatted: NomadEventWithDetails[] = (eventsData || []).map((event: any) => {
        const categoryIds: string[] = event.category_id || [];
        const categories = categoryIds
          .map((catId) => categoryMap.get(catId))
          .filter(Boolean);

        return {
          ...event,
          categories,
        } as NomadEventWithDetails;
      });

      setEvents(formatted);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function load() {
      if (isMounted) {
        await fetchEvents();
      }
    }

    load();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, type, upcomingOnly]);

  const refreshEvents = () => {
    fetchEvents();
  };

  return { events, loading, error, refreshEvents };
}
