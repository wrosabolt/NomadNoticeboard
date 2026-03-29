'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MapPin, Calendar, User, Star, DollarSign, Mail, Phone, ExternalLink, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Header from './Header';
import { supabase } from '../lib/supabase';
import { NoticeWithDetails } from '../types/database.types';
import { useAuth } from '../contexts/AuthContext';

interface NoticeDetailClientProps {
  noticeId: string;
}

export default function NoticeDetailClient({ noticeId }: NoticeDetailClientProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [notice, setNotice] = useState<NoticeWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userRating, setUserRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [itemType, setItemType] = useState<'notice' | 'location'>('notice');
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNoticeDetails();
    if (user) {
      fetchUserRating();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticeId, user]);

  async function fetchNoticeDetails() {
    try {
      setLoading(true);
      setError(null);

      // Try locations first
      const { data: locationData, error: locationError } = await supabase
        .from('locations')
        .select(`
          *,
          profiles(*)
        `)
        .eq('id', noticeId)
        .eq('is_active', true)
        .maybeSingle();

      let data = locationData;
      let isLocation = true;

      // If not found in locations, try notices
      if (!locationData && !locationError) {
        const { data: noticeData, error: noticeError } = await supabase
          .from('notices')
          .select(`
            *,
            profiles(*)
          `)
          .eq('id', noticeId)
          .eq('is_active', true)
          .maybeSingle();

        if (noticeError) throw noticeError;
        data = noticeData;
        isLocation = false;
      } else if (locationError) {
        throw locationError;
      }

      if (!data) {
        setError('Notice not found');
        return;
      }

      const { data: allCategories } = await supabase
        .from('categories')
        .select('*');

      const categoriesMap = new Map(allCategories?.map(cat => [cat.id, cat]) || []);

      const noticeCategories = data.category_id
        .map((catId: string) => categoriesMap.get(catId))
        .filter((cat: any): cat is any => cat !== undefined);

      let average_rating = undefined;
      let rating_count = 0;

      if (isLocation) {
        const { data: ratings } = await supabase
          .from('item_ratings')
          .select('rating')
          .eq('item_id', data.id)
          .eq('item_type', 'location');

        average_rating = ratings && ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
          : undefined;
        rating_count = ratings?.length || 0;
      }

      setItemType(isLocation ? 'location' : 'notice');
      setNotice({
        ...data,
        title: isLocation ? data.name : data.title,
        location_name: isLocation ? data.name : data.location_name,
        categories: noticeCategories,
        average_rating,
        rating_count,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching notice:', err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserRating() {
    try {
      const { data } = await supabase
        .from('item_ratings')
        .select('rating')
        .eq('item_id', noticeId)
        .eq('user_id', user?.id)
        .maybeSingle();

      if (data) {
        setUserRating(data.rating);
      }
    } catch (err) {
      console.error('Error fetching user rating:', err);
    }
  }

  async function handleRating(rating: number) {
    if (!user) {
      alert('Please sign in to rate this location');
      return;
    }

    if (itemType !== 'location') {
      return;
    }

    try {
      setIsSubmittingRating(true);

      const { error } = await supabase
        .from('item_ratings')
        .upsert({
          item_id: noticeId,
          item_type: 'location',
          user_id: user.id,
          rating,
        }, {
          onConflict: 'item_id,user_id',
        });

      if (error) throw error;

      setUserRating(rating);
      fetchNoticeDetails();
    } catch (err) {
      console.error('Error submitting rating:', err);
      alert('Failed to submit rating');
    } finally {
      setIsSubmittingRating(false);
    }
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  const nextImage = () => {
    if (!notice?.images || notice.images.length <= 1) return;
    const nextIndex = (currentImageIndex + 1) % notice.images.length;
    setCurrentImageIndex(nextIndex);
    scrollToImage(nextIndex);
  };

  const prevImage = () => {
    if (!notice?.images || notice.images.length <= 1) return;
    const prevIndex = (currentImageIndex - 1 + notice.images.length) % notice.images.length;
    setCurrentImageIndex(prevIndex);
    scrollToImage(prevIndex);
  };

  const scrollToImage = (index: number) => {
    if (imageContainerRef.current) {
      const container = imageContainerRef.current;
      const scrollWidth = container.offsetWidth;
      container.scrollTo({
        left: scrollWidth * index,
        behavior: 'smooth',
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-300">Loading notice details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !notice) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-8 text-center">
            <p className="text-red-400 mb-4">{error || 'Notice not found'}</p>
            <button
              onClick={() => router.push('/explore')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Explore
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <button
          onClick={() => router.push('/explore')}
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </button>

        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-2xl">
          {notice.images && notice.images.length > 0 && (
            <div className="relative bg-gray-800 group">
              <div
                ref={imageContainerRef}
                className="flex overflow-x-auto gap-2 scrollbar-hide snap-x snap-mandatory"
                onScroll={(e) => {
                  const container = e.currentTarget;
                  const scrollLeft = container.scrollLeft;
                  const itemWidth = container.offsetWidth;
                  const index = Math.round(scrollLeft / itemWidth);
                  setCurrentImageIndex(index);
                }}
              >
                {notice.images.map((image, index) => (
                  <div key={index} className="flex-shrink-0 w-full h-64 sm:h-96 snap-center">
                    <img
                      src={image}
                      alt={`${notice.title} - Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
              {notice.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all opacity-0 group-hover:opacity-100 items-center justify-center z-10"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-3 rounded-full transition-all opacity-0 group-hover:opacity-100 items-center justify-center z-10"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                  <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full text-white text-sm">
                    {currentImageIndex + 1} / {notice.images.length}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                {notice.title}
              </h1>

              <div className="flex flex-wrap gap-2 mb-4">
                {notice.categories.map((category) => (
                  <span
                    key={category.id}
                    className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-full text-sm"
                  >
                    {category.name}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-gray-300">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span>{notice.location_name}</span>
                </div>

                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-400" />
                  <span>{notice.profiles.username || notice.profiles.email}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-400" />
                  <span>{formatDate(notice.created_at)}</span>
                </div>

                {notice.price && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-green-400" />
                    <span className="text-green-400 font-semibold">
                      {notice.price_currency} {notice.price}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {notice.average_rating && (
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                <span className="text-white font-semibold">
                  {notice.average_rating.toFixed(1)}
                </span>
                <span className="text-gray-400">
                  ({notice.rating_count} {notice.rating_count === 1 ? 'rating' : 'ratings'})
                </span>
              </div>
            )}

            <div className="border-t border-gray-700 pt-6">
              <h2 className="text-xl font-bold text-white mb-3">Description</h2>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                {notice.description}
              </p>
            </div>

            {notice.address && (
              <div className="border-t border-gray-700 pt-6">
                <h2 className="text-xl font-bold text-white mb-3">Address</h2>
                <p className="text-gray-300">{notice.address}</p>
              </div>
            )}

            {notice.contact_info && (
              <div className="border-t border-gray-700 pt-6">
                <h2 className="text-xl font-bold text-white mb-3">Contact Information</h2>
                <div className="space-y-2">
                  {notice.contact_info.email && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <Mail className="w-4 h-4 text-blue-400" />
                      <a
                        href={`mailto:${notice.contact_info.email}`}
                        className="hover:text-blue-400 transition-colors"
                      >
                        {notice.contact_info.email}
                      </a>
                    </div>
                  )}
                  {notice.contact_info.phone && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <Phone className="w-4 h-4 text-blue-400" />
                      <a
                        href={`tel:${notice.contact_info.phone}`}
                        className="hover:text-blue-400 transition-colors"
                      >
                        {notice.contact_info.phone}
                      </a>
                    </div>
                  )}
                  {notice.contact_info.website && (
                    <div className="flex items-center gap-2 text-gray-300">
                      <ExternalLink className="w-4 h-4 text-blue-400" />
                      <a
                        href={notice.contact_info.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-400 transition-colors"
                      >
                        {notice.contact_info.website}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {itemType === 'location' && (
              <div className="border-t border-gray-700 pt-6">
                <h2 className="text-xl font-bold text-white mb-3">Rate This Location</h2>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => handleRating(rating)}
                      disabled={isSubmittingRating}
                      className="disabled:opacity-50"
                    >
                      <Star
                        className={`w-8 h-8 transition-all ${
                          rating <= userRating
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-600 hover:text-yellow-400'
                        }`}
                      />
                    </button>
                  ))}
                  {userRating > 0 && (
                    <span className="text-gray-300 ml-2">Your rating: {userRating}</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
