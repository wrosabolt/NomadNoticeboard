'use client';

import { useState, useMemo, useEffect } from 'react';
import Header from './Header';
import EnhancedSearchBar from './EnhancedSearchBar';
import CategoryFilter from './CategoryFilter';
import MapView from './MapView';
import NoticeList from './NoticeList';
import FloatingActionButton from './FloatingActionButton';
import { useNotices } from '../hooks/useNotices';
import { useLocations } from '../hooks/useLocations';
import { useNoticeBoard } from '../hooks/useNoticeBoard';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { MapPin, Loader2, Lock } from 'lucide-react';
import { LocationWithDetails } from '../types/database.types';

export default function ExploreClient() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [activeCountry, setActiveCountry] = useState('');
  const [activeCity, setActiveCity] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [detectingLocation, setDetectingLocation] = useState(false);

  const { notices, loading: noticesLoading, error: noticesError, refreshNotices } = useNotices('');
  const { locations, loading: locationsLoading, error: locationsError, refreshLocations } = useLocations('');
  const { noticeItems, loading: noticeBoardLoading } = useNoticeBoard('');

  const loading = noticesLoading || locationsLoading || noticeBoardLoading;
  const error = noticesError || locationsError;

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      detectUserLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Filtered locations for the map
  const filteredLocations = useMemo(() => {
    let result = locations;

    if (activeCountry && activeCity) {
      result = result.filter(item => {
        const addressLower = item.address?.toLowerCase() || '';
        const locationNameLower = item.name?.toLowerCase() || '';
        const cityLower = activeCity.toLowerCase();
        const countryLower = activeCountry.toLowerCase();

        const matchesCity =
          locationNameLower.includes(cityLower) ||
          addressLower.includes(cityLower);

        const matchesCountry = addressLower.includes(countryLower);

        return matchesCity || matchesCountry;
      });
    }

    if (selectedCategories.length > 0) {
      result = result.filter(item =>
        item.categories.some(cat => selectedCategories.includes(cat.slug))
      );
    }

    return result;
  }, [locations, activeCountry, activeCity, selectedCategories]);

  // Filtered notices for the list (only notices with descriptions, not locations)
  const filteredNotices = useMemo(() => {
    let result = notices;

    if (activeCountry && activeCity) {
      result = result.filter(notice => {
        const addressLower = notice.address?.toLowerCase() || '';
        const locationNameLower = notice.location_name?.toLowerCase() || '';
        const cityLower = activeCity.toLowerCase();
        const countryLower = activeCountry.toLowerCase();

        const matchesCity =
          locationNameLower.includes(cityLower) ||
          addressLower.includes(cityLower);

        const matchesCountry = addressLower.includes(countryLower);

        return matchesCity || matchesCountry;
      });
    }

    if (selectedCategories.length > 0) {
      result = result.filter(notice =>
        notice.categories.some(cat => selectedCategories.includes(cat.slug))
      );
    }

    return result
      .filter(notice => notice.description && notice.description.trim().length > 0)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [notices, activeCountry, activeCity, selectedCategories]);

  async function detectUserLocation() {
    if (!navigator.geolocation) {
      return;
    }

    setDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          if (data.address) {
            const detectedCountry = data.address.country || '';
            const detectedCity = data.address.city || data.address.town || data.address.village || '';

            setCountry(detectedCountry);
            setCity(detectedCity);

            localStorage.setItem('nomad_last_country', detectedCountry);
            localStorage.setItem('nomad_last_city', detectedCity);
          }
        } catch (error) {
          console.error('Error reverse geocoding:', error);
        } finally {
          setDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Error getting location:', error);

        const lastCountry = localStorage.getItem('nomad_last_country');
        const lastCity = localStorage.getItem('nomad_last_city');
        if (lastCountry && lastCity) {
          setCountry(lastCountry);
          setCity(lastCity);
        }

        setDetectingLocation(false);
      }
    );
  }

  const handleSearch = () => {
    console.log('Search clicked:', { country, city });
    if (country || city) {
      console.log('Setting active location:', { country, city });
      setActiveCountry(country);
      setActiveCity(city);
    }
  };

  const handleClear = () => {
    setCountry('');
    setCity('');
    setActiveCountry('');
    setActiveCity('');
    setSelectedCategories([]);
  };

  const handleAddLocation = () => {
    router.push('/add');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/20 border border-blue-500/30 rounded-full mb-4">
            <Lock className="w-8 h-8 text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-gray-400 mb-6">Please sign in to explore locations</p>
        </div>
      </div>
    );
  }


  const handleCategoryToggle = (slug: string) => {
    if (slug === 'all') {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(prev =>
        prev.includes(slug)
          ? prev.filter(s => s !== slug)
          : [...prev, slug]
      );
    }
  };

  const hasActiveFilters = activeCountry || activeCity || selectedCategories.length > 0;

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {detectingLocation && (
          <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            <span className="text-blue-400 font-sans">Detecting your location...</span>
          </div>
        )}

        <EnhancedSearchBar
          country={country}
          city={city}
          onCountryChange={setCountry}
          onCityChange={setCity}
          onSearch={handleSearch}
          onClear={handleClear}
        />

        {hasActiveFilters && (
          <div className="hidden sm:block bg-gray-900/50 border border-gray-700 rounded-lg p-4 backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-gray-400 font-sans text-sm">Active Filters:</span>
              {activeCountry && activeCity && (
                <div className="flex items-center gap-1 px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-blue-400 text-sm font-sans">
                  <MapPin className="w-3 h-3" />
                  <span>{activeCity}, {activeCountry}</span>
                </div>
              )}
              {selectedCategories.length > 0 && selectedCategories.map(cat => (
                <span key={cat} className="px-3 py-1 bg-cyan-600/20 border border-cyan-500/30 rounded-full text-cyan-400 text-sm font-sans">
                  {cat}
                </span>
              ))}
              <button
                onClick={handleClear}
                className="ml-auto px-3 py-1 text-gray-400 hover:text-white text-sm font-sans transition-colors"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        <CategoryFilter
          selectedCategories={selectedCategories}
          onSelectCategory={handleCategoryToggle}
        />

        <MapView
          locations={filteredLocations}
          noticeBoard={noticeItems}
          hasActiveSearch={!!(activeCountry || activeCity)}
          searchCity={activeCity}
          searchCountry={activeCountry}
        />

        <NoticeList notices={filteredNotices} loading={loading} error={error} />
      </main>

      <FloatingActionButton onClick={handleAddLocation} />
    </div>
  );
}
