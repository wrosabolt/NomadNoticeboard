'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
import { Loader2, Lock } from 'lucide-react';

export default function BrowseClient() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAddNotice, setShowAddNotice] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const { notices, loading, error, refreshNotices } = useNotices(activeSearch);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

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
          <p className="text-gray-400 mb-6">Please sign in to browse locations</p>
        </div>
      </div>
    );
  }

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
