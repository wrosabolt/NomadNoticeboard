'use client';

import { MapPin, Search } from 'lucide-react';

interface NoticeBoardSearchBarProps {
  country: string;
  city: string;
  onCountryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSearch: () => void;
  onClear: () => void;
}

const POPULAR_COUNTRIES = [
  'Thailand',
  'Portugal',
  'Spain',
  'Mexico',
  'Indonesia',
  'Vietnam',
  'Colombia',
  'Greece',
  'Croatia',
  'Turkey',
  'United States',
  'United Kingdom',
  'Germany',
  'France',
  'Italy',
  'Japan',
  'Australia',
  'Brazil',
  'Argentina',
  'Costa Rica',
];

export default function NoticeBoardSearchBar({
  country,
  city,
  onCountryChange,
  onCityChange,
  onSearch,
  onClear,
}: NoticeBoardSearchBarProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (country || city)) {
      onSearch();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <MapPin className="w-5 h-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="City (e.g., Chiang Mai)"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-12 pr-4 py-3 sm:py-4 bg-gray-900/50 border border-yellow-500/20 text-gray-200 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 backdrop-blur-sm font-sans"
          />
        </div>

        <div className="flex-1 relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <MapPin className="w-5 h-5 text-gray-400" />
          </div>
          <input
            type="text"
            list="countries"
            placeholder="Country (e.g., Thailand)"
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-12 pr-4 py-3 sm:py-4 bg-gray-900/50 border border-yellow-500/20 text-gray-200 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 backdrop-blur-sm font-sans"
          />
          <datalist id="countries">
            {POPULAR_COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <button
          onClick={onSearch}
          className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-yellow-600 to-yellow-500 text-white rounded-lg font-heading font-semibold hover:from-yellow-700 hover:to-yellow-600 transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <Search className="w-5 h-5" />
          Search
        </button>
      </div>

      {!country && !city ? (
        <p className="text-sm text-gray-400 font-sans">
          Enter a city and/or country to find notices in that area
        </p>
      ) : null}
    </div>
  );
}
