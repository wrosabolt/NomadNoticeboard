'use client';

import { MapPin } from 'lucide-react';

interface EnhancedSearchBarProps {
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

export default function EnhancedSearchBar({
  country,
  city,
  onCountryChange,
  onCityChange,
  onSearch,
  onClear,
}: EnhancedSearchBarProps) {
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
            placeholder="City (e.g., Bangkok)"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
            onKeyPress={handleKeyPress}
            className="w-full pl-12 pr-4 py-3 sm:py-4 bg-gray-900/50 border border-gray-700 text-gray-200 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm font-sans"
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
            className="w-full pl-12 pr-4 py-3 sm:py-4 bg-gray-900/50 border border-gray-700 text-gray-200 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm font-sans"
          />
          <datalist id="countries">
            {POPULAR_COUNTRIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <button
          onClick={onSearch}
          disabled={!country && !city}
          className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg font-heading font-semibold hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg disabled:shadow-none"
        >
          Search
        </button>
      </div>

      {!country && !city ? (
        <p className="text-sm text-gray-400 font-sans">
          Enter a city and/or country to search
        </p>
      ) : null}
    </div>
  );
}
