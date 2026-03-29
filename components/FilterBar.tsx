'use client';

import { SlidersHorizontal, Star } from 'lucide-react';
import { useState } from 'react';
import { SortOption } from '../utils/filters';

interface FilterBarProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  minPrice: number | undefined;
  maxPrice: number | undefined;
  minRating: number | undefined;
  onPriceChange: (min: number | undefined, max: number | undefined) => void;
  onRatingChange: (rating: number | undefined) => void;
}

export default function FilterBar({
  sortBy,
  onSortChange,
  minPrice,
  maxPrice,
  minRating,
  onPriceChange,
  onRatingChange,
}: FilterBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFiltersCount = [
    minPrice !== undefined,
    maxPrice !== undefined,
    minRating !== undefined,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="w-full px-4 py-2.5 bg-gray-900/50 border border-gray-700 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 backdrop-blur-sm"
          >
            <option value="recent">Most Recent</option>
            <option value="rating">Highest Rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-900/50 border border-gray-700 text-gray-300 rounded-lg hover:border-blue-500 hover:text-white transition-all backdrop-blur-sm"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 backdrop-blur-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Min Price
              </label>
              <input
                type="number"
                placeholder="No minimum"
                value={minPrice || ''}
                onChange={(e) =>
                  onPriceChange(
                    e.target.value ? parseFloat(e.target.value) : undefined,
                    maxPrice
                  )
                }
                className="w-full px-3 py-2 bg-black/50 border border-gray-700 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Max Price
              </label>
              <input
                type="number"
                placeholder="No maximum"
                value={maxPrice || ''}
                onChange={(e) =>
                  onPriceChange(
                    minPrice,
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
                className="w-full px-3 py-2 bg-black/50 border border-gray-700 text-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Minimum Rating
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() =>
                    onRatingChange(minRating === rating ? undefined : rating)
                  }
                  className={`flex items-center gap-1 px-3 py-2 rounded-lg border transition-all ${
                    minRating === rating
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-black/50 border-gray-700 text-gray-300 hover:border-blue-500'
                  }`}
                >
                  <Star
                    className="w-4 h-4"
                    fill={minRating === rating ? 'currentColor' : 'none'}
                  />
                  <span>{rating}+</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              onPriceChange(undefined, undefined);
              onRatingChange(undefined);
            }}
            className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
