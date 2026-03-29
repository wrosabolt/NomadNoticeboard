'use client';

import { Loader2 } from 'lucide-react';
import NoticeCard from './NoticeCard';
import { NoticeWithDetails } from '../types/database.types';

interface NoticeListProps {
  notices: NoticeWithDetails[];
  loading: boolean;
  error: string | null;
}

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

export default function NoticeList({ notices, loading, error }: NoticeListProps) {

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="relative">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <div className="absolute inset-0 w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
          </div>
          <p className="text-gray-300">Loading notices...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-red-900/20 to-red-800/20 border border-red-800/50 rounded-xl p-6 text-center backdrop-blur-sm">
        <p className="text-red-400">Error loading notices: {error}</p>
      </div>
    );
  }

  if (notices.length === 0) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-blue-900/30 rounded-xl p-12 text-center backdrop-blur-sm shadow-2xl">
        <p className="text-gray-300 text-lg mb-2">No notices found</p>
        <p className="text-gray-500 text-sm">Try adjusting your filters or be the first to post!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <h2 className="text-xl sm:text-2xl font-bold text-white">
        Notices <span className="text-gray-500 text-base sm:text-lg font-normal">({notices.length})</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {notices.map((notice) => (
          <NoticeCard
            key={notice.id}
            id={notice.id}
            title={notice.title}
            categories={notice.categories.map(cat => cat.name)}
            location={notice.location_name}
            date={formatRelativeTime(notice.created_at)}
            author={notice.profiles?.username || 'Anonymous'}
            rating={notice.average_rating}
            price={notice.price_range}
            images={notice.images || []}
          />
        ))}
      </div>
    </div>
  );
}