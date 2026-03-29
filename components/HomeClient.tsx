'use client';

import { useState, useMemo } from 'react';
import Header from './Header';
import SearchBar from './SearchBar';
import CategoryFilter from './CategoryFilter';
import FilterBar from './FilterBar';
import NoticeList from './NoticeList';
import FloatingActionButton from './FloatingActionButton';
import AddNotice from './AddNotice';
import { useNotices } from '../hooks/useNotices';
import { useAuth } from '../contexts/AuthContext';
import { filterAndSortNotices, SortOption } from '../utils/filters';

export default function HomeClient() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddNotice, setShowAddNotice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const { notices, loading, error, refreshNotices } = useNotices(activeSearch);
  const { user } = useAuth();

  const filteredNotices = useMemo(() => {
    let result = notices;

    if (selectedCategory !== 'all') {
      result = result.filter(notice =>
        notice.categories.some(cat => cat.slug === selectedCategory)
      );
    }

    result = filterAndSortNotices(result, {
      sortBy,
      minPrice,
      maxPrice,
      minRating,
    });

    return result;
  }, [notices, selectedCategory, sortBy, minPrice, maxPrice, minRating]);

  const handleAddNoticeClick = () => {
    if (!user) {
      alert('Please sign in to add a location');
      return;
    }
    setShowAddNotice(true);
  };

  const handleNoticeSuccess = () => {
    refreshNotices();
  };

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handlePriceChange = (min: number | undefined, max: number | undefined) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6">
        <SearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearch={handleSearch}
        />

        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <FilterBar
          sortBy={sortBy}
          onSortChange={setSortBy}
          minPrice={minPrice}
          maxPrice={maxPrice}
          minRating={minRating}
          onPriceChange={handlePriceChange}
          onRatingChange={setMinRating}
        />

        <NoticeList notices={filteredNotices} loading={loading} error={error} />
      </main>

      <FloatingActionButton onClick={handleAddNoticeClick} />

      {showAddNotice && (
        <AddNotice
          onClose={() => setShowAddNotice(false)}
          onSuccess={handleNoticeSuccess}
        />
      )}
    </div>
  );
}
