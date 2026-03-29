'use client';

import { Search, MapPin } from 'lucide-react';

interface SearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearch: () => void;
}

export default function SearchBar({ searchQuery, onSearchChange, onSearch }: SearchBarProps) {
  return (
    <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border border-blue-900/30 rounded-xl p-4 sm:p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder="Where are you? (e.g., Bali, Lisbon, Chiang Mai)"
            className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 bg-black/50 border border-gray-700 rounded-lg text-gray-100 placeholder-gray-400 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
        </div>

        <button
          onClick={onSearch}
          className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white rounded-lg transition-all shadow-lg shadow-purple-900/50"
        >
          <Search className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-sm sm:text-base">Search</span>
        </button>
      </div>
    </div>
  );
}