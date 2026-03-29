'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Calendar, User, Star, ChevronLeft, ChevronRight } from 'lucide-react';

interface NoticeCardProps {
  id: string;
  title: string;
  categories: string[];
  location: string;
  date: string;
  author: string;
  rating?: number;
  price?: string;
  images?: string[];
}

export default function NoticeCard({
  id,
  title,
  categories,
  location,
  date,
  author,
  rating,
  price,
  images = [],
}: NoticeCardProps) {
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const hasMultipleImages = images.length > 1;

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    e.stopPropagation();
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (!touchStart || !touchEnd || images.length <= 1) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }
    if (isRightSwipe) {
      setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  const handleClick = () => {
    router.push(`/notice/${id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-purple-500/20 rounded-xl overflow-hidden hover:border-pink-500 hover:shadow-2xl hover:shadow-pink-500/30 transition-all duration-300 cursor-pointer group backdrop-blur-sm relative"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      <div
        className="relative h-40 sm:h-48 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden touch-pan-x"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {images.length > 0 ? (
          <>
            <img src={images[currentImageIndex]} alt={title} className="w-full h-full object-cover pointer-events-none select-none" draggable="false" />
            {hasMultipleImages && (
              <>
                <button
                  onClick={prevImage}
                  className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1 rounded-full transition-all opacity-0 group-hover:opacity-100 items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/80 text-white p-1 rounded-full transition-all opacity-0 group-hover:opacity-100 items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1">
                  {images.map((_, index) => (
                    <div
                      key={index}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${
                        index === currentImageIndex ? 'bg-white w-3' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-gray-600 text-5xl sm:text-6xl opacity-50">🏖️</div>
          </div>
        )}
        <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-wrap gap-1">
          {categories.map((category, index) => {
            const gradients = [
              'from-blue-600 to-cyan-500',
              'from-purple-600 to-pink-500',
              'from-pink-600 to-rose-500',
              'from-indigo-600 to-purple-500',
            ];
            const gradient = gradients[index % gradients.length];
            return (
              <span
                key={index}
                className={`px-2 sm:px-3 py-0.5 sm:py-1 bg-gradient-to-r ${gradient} text-white text-xs font-semibold rounded-full shadow-lg`}
              >
                {category}
              </span>
            );
          })}
        </div>
        {price && (
          <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
            <span className="px-2 sm:px-3 py-0.5 sm:py-1 bg-black/80 backdrop-blur-sm text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 text-xs sm:text-sm font-bold rounded-full border border-blue-500/40 shadow-lg shadow-blue-500/20">
              {price}
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5">
        <h3 className="text-base sm:text-lg font-semibold text-white mb-2 sm:mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-400 group-hover:via-purple-400 group-hover:to-pink-400 transition-all duration-300 line-clamp-2">
          {title}
        </h3>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex items-center text-xs sm:text-sm text-gray-400">
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-pink-500 flex-shrink-0" />
            <span className="truncate">{location}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center text-xs sm:text-sm text-gray-400">
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-blue-500 flex-shrink-0" />
              {date}
            </div>

            {rating && (
              <div className="flex items-center text-xs sm:text-sm text-gray-400">
                <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                {rating.toFixed(1)}
              </div>
            )}
          </div>

          <div className="flex items-center text-xs sm:text-sm text-gray-400 pt-1.5 sm:pt-2 border-t border-purple-500/20">
            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2 text-purple-400 flex-shrink-0" />
            <span className="truncate">{author}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
