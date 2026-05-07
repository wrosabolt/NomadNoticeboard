'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Trash2,
  Eye,
  StickyNote,
  MapPin,
  Calendar,
  User,
  Mail,
  Phone,
  MessageSquare,
} from 'lucide-react';
import { NoticeBoardItem } from '@/hooks/useNoticeBoard';

export default function NoticeBoardManagement() {
  const router = useRouter();
  const [items, setItems] = useState<NoticeBoardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');

  useEffect(() => {
    fetchNoticeBoard();
  }, []);

  async function fetchNoticeBoard() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('notice_board')
        .select(`
          *,
          profiles(*)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching notice board:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this notice? This action cannot be undone.')) return;

    try {
      // Soft delete via is_active = false (matches the user-facing delete flow)
      const { error } = await supabase
        .from('notice_board')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error('Error deleting notice:', error);
      alert('Failed to delete notice');
    }
  }

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        searchQuery === '' ||
        item.title.toLowerCase().includes(q) ||
        item.notice_details.toLowerCase().includes(q);
      const matchesCity = cityFilter === '' || item.city === cityFilter;
      const matchesCountry = countryFilter === '' || item.country === countryFilter;
      return matchesSearch && matchesCity && matchesCountry;
    });
  }, [items, searchQuery, cityFilter, countryFilter]);

  const uniqueCities = useMemo(
    () => Array.from(new Set(items.map((item) => item.city))).sort(),
    [items]
  );
  const uniqueCountries = useMemo(
    () => Array.from(new Set(items.map((item) => item.country))).sort(),
    [items]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search notices..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Cities</option>
            {uniqueCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Countries</option>
            {uniqueCountries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((notice) => {
          const contact = notice.contact_details || {};
          return (
            <div
              key={notice.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-4 gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StickyNote className="text-yellow-500 flex-shrink-0" size={18} />
                    <h3 className="text-lg font-semibold text-gray-900 truncate">{notice.title}</h3>
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-2">{notice.notice_details}</p>
                </div>

                {/* Same-size icon buttons stacked vertically. Fixed width + height
                    so they always look identical. Tooltips on hover. */}
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => router.push(`/notice-board/${notice.id}`)}
                    className="w-10 h-10 inline-flex items-center justify-center bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                    title="View notice"
                    aria-label="View notice"
                  >
                    <Eye size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(notice.id)}
                    className="w-10 h-10 inline-flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                    title="Delete notice"
                    aria-label="Delete notice"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin size={16} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">
                    {notice.city}, {notice.country}
                  </span>
                </div>

                {(contact.email || contact.phone || contact.line_id || contact.whatsapp) && (
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900"
                      >
                        <Mail size={14} />
                        <span className="truncate max-w-[150px]">{contact.email}</span>
                      </a>
                    )}
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900"
                      >
                        <Phone size={14} />
                        <span>{contact.phone}</span>
                      </a>
                    )}
                    {contact.whatsapp && (
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        <MessageSquare size={14} />
                        <span>{contact.whatsapp}</span>
                      </span>
                    )}
                    {contact.line_id && (
                      <span className="flex items-center gap-1 text-xs text-gray-600">
                        <MessageSquare size={14} />
                        <span>Line: {contact.line_id}</span>
                      </span>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <User size={14} />
                    <span>{notice.profiles?.username || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>{new Date(notice.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <StickyNote className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-500">
            {items.length === 0 ? 'No notices have been posted yet.' : 'No notices match your filters.'}
          </p>
        </div>
      )}

      {/* Footer counter */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Showing:</strong> {filtered.length} of {items.length} notices
        </p>
      </div>
    </div>
  );
}
