import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { NoticeWithDetails } from '../types/database.types';

export function useNotices(searchQuery?: string) {
  const [notices, setNotices] = useState<NoticeWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadNotices() {
      if (isMounted) {
        await fetchNotices();
      }
    }

    loadNotices();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  async function fetchNotices() {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('notices')
        .select(`
          *,
          profiles(*)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (searchQuery && searchQuery.trim()) {
        query = query.or(`location_name.ilike.%${searchQuery}%,address.ilike.%${searchQuery}%`);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const { data: allCategories } = await supabase
        .from('categories')
        .select('*');

      const categoriesMap = new Map(allCategories?.map(cat => [cat.id, cat]) || []);

      const noticesWithDetails = await Promise.all(
        (data || []).map(async (notice) => {
          const noticeCategories = notice.category_id
            .map((catId: string) => categoriesMap.get(catId))
            .filter((cat: any): cat is any => cat !== undefined);

          const lat = notice.latitude
            ? (typeof notice.latitude === 'number' ? notice.latitude : parseFloat(String(notice.latitude)))
            : null;
          const lng = notice.longitude
            ? (typeof notice.longitude === 'number' ? notice.longitude : parseFloat(String(notice.longitude)))
            : null;

          return {
            ...notice,
            latitude: lat,
            longitude: lng,
            categories: noticeCategories,
            average_rating: undefined,
            rating_count: 0,
          };
        })
      );

      setNotices(noticesWithDetails);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching notices:', err);
    } finally {
      setLoading(false);
    }
  }

  return { notices, loading, error, refreshNotices: fetchNotices };
}
