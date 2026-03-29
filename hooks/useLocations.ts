import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { LocationWithDetails } from '../types/database.types';

export function useLocations(searchQuery: string = '') {
  const [locations, setLocations] = useState<LocationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('locations')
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
        .order('created_at', { ascending: false });

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,address.ilike.%${searchQuery}%`);
      }

      const { data: locationsData, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      const { data: categoriesData } = await supabase
        .from('categories')
        .select('*');

      const categoryMap = new Map((categoriesData || []).map(cat => [cat.id, cat]));

      const formattedLocations = await Promise.all(
        (locationsData || []).map(async (location: any) => {
          const categoryIds = location.category_id || [];
          const categories = categoryIds
            .map((catId: string) => categoryMap.get(catId))
            .filter(Boolean);

          const { data: ratings } = await supabase
            .from('item_ratings')
            .select('rating')
            .eq('item_id', location.id)
            .eq('item_type', 'location');

          const average_rating = ratings && ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
            : undefined;

          return {
            ...location,
            categories,
            average_rating,
            rating_count: ratings?.length || 0,
          };
        })
      );

      setLocations(formattedLocations);
    } catch (err) {
      console.error('Error fetching locations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function loadLocations() {
      if (isMounted) {
        await fetchLocations();
      }
    }

    loadLocations();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const refreshLocations = () => {
    fetchLocations();
  };

  return { locations, loading, error, refreshLocations };
}
