import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Category } from '../types/database.types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (fetchError) throw fetchError;

      let filteredCategories = (data || []).filter(cat => cat.slug !== 'work');

      const otherCategory = filteredCategories.find(cat => cat.slug === 'other');
      if (otherCategory) {
        filteredCategories = filteredCategories.filter(cat => cat.slug !== 'other');
        filteredCategories.push(otherCategory);
      }

      setCategories(filteredCategories);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  }

  return { categories, loading, error };
}
