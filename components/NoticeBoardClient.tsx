'use client';

import { useState, useMemo, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from './Header';
import NoticeBoardSearchBar from './NoticeBoardSearchBar';
import PostItNoticeCard from './PostItNoticeCard';
import FloatingActionButton from './FloatingActionButton';
import AddNoticeBoardItem from './AddNoticeBoardItem';
import { useNoticeBoard } from '../hooks/useNoticeBoard';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, Lock, Filter, X } from 'lucide-react';

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} week${Math.floor(diffInDays / 7) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffInDays / 30)} month${Math.floor(diffInDays / 30) > 1 ? 's' : ''} ago`;
}

function NoticeBoardClientInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [showAddNotice, setShowAddNotice] = useState(false);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [keywordSearch, setKeywordSearch] = useState('');
  const [activeCity, setActiveCity] = useState('');
  const [activeCountry, setActiveCountry] = useState('');
  const [activeKeyword, setActiveKeyword] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const { noticeItems, loading, error, refreshNoticeBoard } = useNoticeBoard(activeCity, activeCountry, activeKeyword);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  // Auto-open the "Post a Notice" form when arriving from the home page card
  // via /notice-board?action=post. Strips the query param afterward so a
  // refresh doesn't re-trigger it.
  useEffect(() => {
    if (!authLoading && user && searchParams?.get('action') === 'post') {
      setShowAddNotice(true);
      router.replace('/notice-board');
    }
  }, [authLoading, user, searchParams, router]);

  const filteredNotices = useMemo(() => {
    return noticeItems;
  }, [noticeItems]);


  const handleAddNoticeClick = () => {
    setShowAddNotice(true);
  };

  const handleNoticeSuccess = () => {
    refreshNoticeBoard();
  };

  const handleSearch = () => {
    setActiveCity(city);
    setActiveCountry(country);
    setActiveKeyword(keywordSearch);
  };

  const handleClearSearch = () => {
    setCity('');
    setCountry('');
    setKeywordSearch('');
    setActiveCity('');
    setActiveCountry('');
    setActiveKeyword('');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-yellow-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-yellow-600/20 border border-yellow-500/30 rounded-full mb-4">
            <Lock className="w-8 h-8 text-yellow-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Sign In Required</h2>
          <p className="text-gray-400 mb-6">Please sign in to view the notice board</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-yellow-400 mb-2">Notice Board</h1>
          <p className="text-gray-400">Community bulletin for digital nomads</p>
        </div>

        <NoticeBoardSearchBar
          city={city}
          country={country}
          onCityChange={setCity}
          onCountryChange={setCountry}
          onSearch={handleSearch}
          onClear={handleClearSearch}
        />

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-600/20 border border-yellow-500/30 text-yellow-400 rounded-lg hover:bg-yellow-600/30 transition-all"
          >
            <Filter className="w-4 h-4" />
            Keyword Search
            {keywordSearch && (
              <span className="px-2 py-0.5 bg-yellow-500 text-black rounded-full text-xs font-semibold">
                1
              </span>
            )}
          </button>

          {(activeCity || activeCountry || activeKeyword) && (
            <button
              onClick={handleClearSearch}
              className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
              Clear all
            </button>
          )}
        </div>

        {showFilters && (
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-yellow-500/20 rounded-xl p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Search in notice content</label>
              <input
                type="text"
                placeholder="Enter keywords to search in titles and descriptions..."
                value={keywordSearch}
                onChange={(e) => setKeywordSearch(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full px-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
              />
              <p className="text-xs text-gray-500 mt-2">Press Enter or click Search to apply</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-yellow-400 animate-spin mx-auto mb-4" />
              <p className="text-gray-300">Loading notices...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-6 text-center">
            <p className="text-red-400">Error loading notices: {error}</p>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-yellow-500/20 rounded-xl p-12 text-center">
            <p className="text-gray-300 text-lg mb-2">No notices found</p>
            <p className="text-gray-500 text-sm">Be the first to post a notice!</p>
          </div>
        ) : (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">
              Notices <span className="text-gray-500 text-base sm:text-lg font-normal">({filteredNotices.length})</span>
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {filteredNotices.map((notice, index) => (
                <PostItNoticeCard
                  key={notice.id}
                  id={notice.id}
                  title={notice.title}
                  date={formatRelativeTime(notice.created_at)}
                  author={notice.profiles?.username || 'Anonymous'}
                  authorAvatar={notice.profiles?.avatar_url}
                  city={notice.city}
                  country={notice.country}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <FloatingActionButton onClick={handleAddNoticeClick} label="Add to Notice Board" />

      {showAddNotice && (
        <AddNoticeBoardItem
          onClose={() => setShowAddNotice(false)}
          onSuccess={handleNoticeSuccess}
        />
      )}
    </div>
  );
}

export default function NoticeBoardClient() {
  return (
    <Suspense fallback={null}>
      <NoticeBoardClientInner />
    </Suspense>
  );
}
