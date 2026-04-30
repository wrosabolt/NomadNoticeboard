import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Profile } from '../types/database.types';

export interface NoticeBoardItem {
  id: string;
  title: string;
  notice_details: string;
  author_id: string;
  city: string;
  country: string;
  contact_details: {
    email?: string;
    phone?: string;
    line_id?: string;
    whatsapp?: string;
  };
  latitude: number | null;
  longitude: number | null;
  image_urls: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  profiles: Profile;
}

export function useNoticeBoard(city: string = '', country: string = '', keyword: string = '') {
  const [noticeItems, setNoticeItems] = useState<NoticeBoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNoticeBoard = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('notice_board')
        .select(`
          *,
          profiles(*)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (city) {
        query = query.ilike('city', `%${city}%`);
      }

      if (country) {
        query = query.ilike('country', `%${country}%`);
      }

      if (keyword) {
        query = query.or(`title.ilike.%${keyword}%,notice_details.ilike.%${keyword}%`);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      setNoticeItems(data || []);
    } catch (err) {
      console.error('Error fetching notice board items:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch notice board items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNoticeBoard();
  }, [city, country, keyword]);

  const refreshNoticeBoard = () => {
    fetchNoticeBoard();
  };

  return { noticeItems, loading, error, refreshNoticeBoard };
}
