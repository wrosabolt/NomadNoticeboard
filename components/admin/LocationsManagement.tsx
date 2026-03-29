'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, MapPin, Trash2, Star, Calendar, User, ExternalLink } from 'lucide-react';

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  category: string;
  description: string | null;
  website: string | null;
  phone: string | null;
  wifi_available: boolean;
  power_outlets: boolean;
  user_id: string;
  created_at: string;
  average_rating: number | null;
  total_ratings: number;
  profiles: {
    username: string;
  };
}

export default function LocationsManagement() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchLocations();
  }, []);

  useEffect(() => {
    filterLocations();
  }, [searchTerm, categoryFilter, locations]);

  const fetchLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('locations')
        .select(`
          *,
          profiles (username)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setLocations(data || []);

      const uniqueCategories = Array.from(new Set(data?.map((loc) => loc.category) || []));
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLocations = () => {
    let filtered = [...locations];

    if (searchTerm) {
      filtered = filtered.filter(
        (location) =>
          location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
          location.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
          location.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((location) => location.category === categoryFilter);
    }

    setFilteredLocations(filtered);
  };

  const deleteLocation = async (locationId: string) => {
    if (!confirm('Are you sure you want to delete this location? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase.from('locations').delete().eq('id', locationId);

      if (error) throw error;

      setLocations(locations.filter((loc) => loc.id !== locationId));
    } catch (error) {
      console.error('Error deleting location:', error);
      alert('Failed to delete location');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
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
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredLocations.map((location) => (
          <div
            key={location.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{location.name}</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <MapPin size={16} />
                  <span>{location.city}, {location.country}</span>
                </div>
                <p className="text-sm text-gray-600">{location.address}</p>
              </div>
              <button
                onClick={() => deleteLocation(location.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete location"
              >
                <Trash2 size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-4 text-sm">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {location.category}
                </span>
                {location.average_rating && (
                  <div className="flex items-center gap-1 text-gray-600">
                    <Star size={16} className="text-yellow-500 fill-current" />
                    <span className="font-medium">{location.average_rating.toFixed(1)}</span>
                    <span className="text-gray-500">({location.total_ratings})</span>
                  </div>
                )}
              </div>

              {location.description && (
                <p className="text-sm text-gray-700 line-clamp-2">{location.description}</p>
              )}

              <div className="flex flex-wrap gap-2 text-xs">
                {location.wifi_available && (
                  <span className="px-2 py-1 bg-green-50 text-green-700 rounded-full">WiFi</span>
                )}
                {location.power_outlets && (
                  <span className="px-2 py-1 bg-green-50 text-green-700 rounded-full">Power</span>
                )}
              </div>

              {(location.website || location.phone) && (
                <div className="pt-3 border-t border-gray-200 space-y-1">
                  {location.website && (
                    <a
                      href={location.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                    >
                      <ExternalLink size={14} />
                      Website
                    </a>
                  )}
                  {location.phone && (
                    <p className="text-sm text-gray-600">📞 {location.phone}</p>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <User size={14} />
                  <span>{location.profiles.username}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={14} />
                  <span>{new Date(location.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredLocations.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <MapPin className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-500">No locations found</p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>Total Locations:</strong> {filteredLocations.length} of {locations.length}
        </p>
      </div>
    </div>
  );
}
