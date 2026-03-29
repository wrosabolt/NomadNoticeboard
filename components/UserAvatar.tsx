'use client';

import { useState, useRef, useEffect } from 'react';
import { User, LogOut, BookOpen, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';

interface UserAvatarProps {
  onProfileClick: () => void;
  onUserGuideClick: () => void;
}

export default function UserAvatar({ onProfileClick, onUserGuideClick }: UserAvatarProps) {
  const { profile, signOut } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    setIsOpen(false);
    onProfileClick();
  };

  const handleUserGuideClick = () => {
    setIsOpen(false);
    onUserGuideClick();
  };

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut();
  };

  const handleAdminClick = () => {
    setIsOpen(false);
    router.push('/admin/dashboard');
  };

  const getInitials = () => {
    if (profile?.username) {
      return profile.username.substring(0, 2).toUpperCase();
    }
    if (profile?.email) {
      return profile.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-[60]"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center overflow-hidden border-2 border-gray-700 hover:border-blue-500 transition-all duration-200 focus:outline-none"
          aria-label="User menu"
        >
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.username || 'User'}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white font-semibold text-sm">
              {getInitials()}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-3 w-56 bg-gray-900 border border-gray-700 rounded-lg shadow-2xl overflow-hidden z-[70]">
          <div className="p-3 border-b border-gray-800">
            <p className="text-white font-semibold text-sm truncate">
              {profile?.username ? `@${profile.username}` : 'User'}
            </p>
            <p className="text-gray-400 text-xs truncate">
              {profile?.email}
            </p>
          </div>

          <div className="py-1">
            <button
              onClick={handleProfileClick}
              className="w-full px-4 py-2.5 text-left text-gray-300 hover:bg-gray-800 transition-colors flex items-center space-x-3 group"
            >
              <User className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
              <span className="text-sm">View Profile</span>
            </button>

            {profile?.is_admin && (
              <button
                onClick={handleAdminClick}
                className="w-full px-4 py-2.5 text-left text-gray-300 hover:bg-gray-800 transition-colors flex items-center space-x-3 group"
              >
                <LayoutDashboard className="w-4 h-4 text-gray-400 group-hover:text-yellow-400 transition-colors" />
                <span className="text-sm">Admin Dashboard</span>
              </button>
            )}

            <button
              onClick={handleUserGuideClick}
              className="w-full px-4 py-2.5 text-left text-gray-300 hover:bg-gray-800 transition-colors flex items-center space-x-3 group"
            >
              <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-cyan-400 transition-colors" />
              <span className="text-sm">User Guide</span>
            </button>

            <button
              onClick={handleSignOut}
              className="w-full px-4 py-2.5 text-left text-gray-300 hover:bg-gray-800 transition-colors flex items-center space-x-3 group"
            >
              <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-400 transition-colors" />
              <span className="text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      )}
      </div>
    </>
  );
}
