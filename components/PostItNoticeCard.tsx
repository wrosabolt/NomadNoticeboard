'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, User } from 'lucide-react';

interface PostItNoticeCardProps {
  id: string;
  title: string;
  date: string;
  author: string;
  authorAvatar?: string | null;
  city: string;
  country: string;
  index?: number;
}

type NoticeStyle = 'yellow' | 'green' | 'pink' | 'blue' | 'torn';

const NOTICE_STYLES = {
  yellow: {
    background: 'bg-gradient-to-br from-yellow-300 via-yellow-200 to-yellow-300',
    border: 'border-t-4 sm:border-t-8 border-yellow-400',
    tape: 'bg-yellow-100/60',
    userIcon: 'bg-yellow-400',
  },
  green: {
    background: 'bg-gradient-to-br from-green-300 via-green-200 to-green-300',
    border: 'border-t-4 sm:border-t-8 border-green-400',
    tape: 'bg-green-100/60',
    userIcon: 'bg-green-400',
  },
  pink: {
    background: 'bg-gradient-to-br from-pink-300 via-pink-200 to-pink-300',
    border: 'border-t-4 sm:border-t-8 border-pink-400',
    tape: 'bg-pink-100/60',
    userIcon: 'bg-pink-400',
  },
  blue: {
    background: 'bg-gradient-to-br from-blue-300 via-blue-200 to-blue-300',
    border: 'border-t-4 sm:border-t-8 border-blue-400',
    tape: 'bg-blue-100/60',
    userIcon: 'bg-blue-400',
  },
  torn: {
    background: 'bg-gradient-to-br from-amber-50 via-yellow-50 to-amber-50',
    border: '',
    tape: 'bg-gray-200/50',
    userIcon: 'bg-gray-300',
  },
};

function getStyleFromId(id: string): NoticeStyle {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = ((hash << 5) - hash) + id.charCodeAt(i);
    hash = hash & hash;
  }
  const styles: NoticeStyle[] = ['yellow', 'green', 'pink', 'blue', 'torn'];
  return styles[Math.abs(hash) % styles.length];
}

export default function PostItNoticeCard({
  id,
  title,
  date,
  author,
  authorAvatar,
  city,
  country,
  index = 0,
}: PostItNoticeCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

  const rotations = ['-2deg', '1deg', '-1deg', '2deg', '0deg', '-1.5deg', '1.5deg'];
  const rotation = rotations[index % rotations.length];

  const style = getStyleFromId(id);
  const styleConfig = NOTICE_STYLES[style];
  const isTorn = style === 'torn';

  const handleClick = () => {
    router.push(`/notice-board/${id}`);
  };

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative cursor-pointer transition-all duration-300 ease-out"
      style={{
        transform: isHovered ? 'scale(1.05) rotate(0deg) translateY(-8px)' : `rotate(${rotation})`,
      }}
    >
      <div
        className={`${styleConfig.background} ${styleConfig.border} ${isTorn ? 'border border-gray-300' : ''} rounded-sm p-3 sm:p-6 shadow-lg hover:shadow-2xl transition-shadow duration-300 min-h-[120px] sm:min-h-[220px] flex flex-col relative overflow-hidden`}
        style={isTorn ? {
          clipPath: 'polygon(0% 0%, 2% 1%, 5% 0%, 8% 2%, 12% 0%, 15% 1%, 18% 0%, 22% 1.5%, 25% 0%, 28% 1%, 32% 0%, 35% 1.5%, 38% 0%, 42% 1%, 45% 0%, 48% 2%, 52% 0%, 55% 1%, 58% 0%, 62% 1.5%, 65% 0%, 68% 1%, 72% 0%, 75% 2%, 78% 0%, 82% 1%, 85% 0%, 88% 1.5%, 92% 0%, 95% 1%, 98% 0%, 100% 2%, 100% 100%, 99% 98%, 98% 100%, 95% 99%, 93% 100%, 90% 98.5%, 87% 100%, 85% 99%, 82% 100%, 78% 98%, 75% 100%, 72% 99%, 68% 100%, 65% 98.5%, 62% 100%, 58% 99%, 55% 100%, 52% 98%, 48% 100%, 45% 99%, 42% 100%, 38% 98.5%, 35% 100%, 32% 99%, 28% 100%, 25% 98%, 22% 100%, 18% 99%, 15% 100%, 12% 98.5%, 8% 100%, 5% 99%, 2% 100%, 0% 98%)',
        } : {}}
      >
        {isTorn ? (
          <div className={`absolute top-2 left-1/2 -translate-x-1/2 w-12 h-5 sm:w-20 sm:h-7 ${styleConfig.tape} rounded-sm shadow-md opacity-70`} />
        ) : (
          <div className={`absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-4 sm:w-16 sm:h-6 ${styleConfig.tape} rounded-sm shadow-md`} />
        )}

        <div className="flex-1 flex items-center justify-center">
          <h3 className="text-sm sm:text-lg font-bold text-gray-800 leading-tight line-clamp-3 sm:line-clamp-4 font-handwriting text-center sm:text-left">
            {title}
          </h3>
        </div>

        <div className={`hidden sm:block space-y-2 text-xs text-gray-700 ${isTorn ? 'border-t border-gray-300' : `border-t ${styleConfig.border.includes('yellow') ? 'border-yellow-400/30' : styleConfig.border.includes('green') ? 'border-green-400/30' : styleConfig.border.includes('pink') ? 'border-pink-400/30' : styleConfig.border.includes('blue') ? 'border-blue-400/30' : 'border-gray-300'}`} pt-3 mt-4`}>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
            <span className="truncate">{date}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              {authorAvatar ? (
                <img
                  src={authorAvatar}
                  alt={author}
                  className="w-5 h-5 rounded-full border border-gray-400"
                />
              ) : (
                <div className={`w-5 h-5 rounded-full ${styleConfig.userIcon} border border-gray-400 flex items-center justify-center flex-shrink-0`}>
                  <User className="w-3 h-3 text-gray-700" />
                </div>
              )}
              <span className="truncate font-medium">{author}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs font-medium text-gray-600">
            <span className="truncate">{city}, {country}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
