'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { MapPin, User, LogIn, Home, Search, StickyNote, Menu, X, BookOpen, Calendar } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import SignIn from './SignIn';
import SignUp from './SignUp';
import UserAvatar from './UserAvatar';
import Profile from './Profile';
import UserGuideModal from './UserGuideModal';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showUserGuide, setShowUserGuide] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <>
      <header className="bg-gradient-to-r from-gray-950 via-purple-950/30 to-gray-950 border-b border-purple-500/20 shadow-2xl backdrop-blur-sm relative z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-pink-500/5 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 sm:gap-6">
              <button
                onClick={() => router.push('/')}
                className="flex items-center space-x-2 sm:space-x-3 hover:opacity-80 transition-opacity"
              >
                <div className="bg-gradient-to-br from-pink-600 via-purple-600 to-blue-600 p-1.5 sm:p-2 rounded-lg shadow-lg shadow-pink-500/30">
                  <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl md:text-2xl font-heading font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                    Nomad Notice Board
                  </h1>
                  <p className="text-xs text-gray-400 hidden sm:block font-sans">
                    {pathname === '/' && 'Discover. Connect. Explore.'}
                    {pathname === '/start-here' && 'Start Here - Your Guide'}
                    {pathname === '/explore' && 'Exploring'}
                    {pathname === '/add' && 'Adding Location'}
                    {pathname === '/events' && 'Events & Meetups'}
                    {pathname.startsWith('/events/') && 'Event Details'}
                    {pathname === '/create-event' && 'Creating an Event'}
                    {pathname === '/notice-board' && 'Notice Board'}
                    {pathname.startsWith('/notice-board/') && 'Notice Details'}
                  </p>
                </div>
              </button>

              <nav className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => router.push('/')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-sans ${
                    pathname === '/'
                      ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg shadow-pink-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-purple-900/30'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  Home
                </button>
                <button
                  onClick={() => router.push('/start-here')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-sans ${
                    pathname === '/start-here'
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-emerald-900/30'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  Start Here
                </button>
                <button
                  onClick={() => router.push('/explore')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-sans ${
                    pathname === '/explore'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-blue-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-blue-900/30'
                  }`}
                >
                  <Search className="w-4 h-4" />
                  Explore
                </button>
                <button
                  onClick={() => router.push('/events')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-sans ${
                    pathname.startsWith('/events') || pathname === '/create-event'
                      ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg shadow-green-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-green-900/30'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Events
                </button>
                <button
                  onClick={() => router.push('/notice-board')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all font-sans ${
                    pathname.startsWith('/notice-board')
                      ? 'bg-gradient-to-r from-yellow-600 to-yellow-500 text-white shadow-lg shadow-yellow-500/30'
                      : 'text-gray-300 hover:text-white hover:bg-yellow-900/30'
                  }`}
                >
                  <StickyNote className="w-4 h-4" />
                  Notice Board
                </button>
              </nav>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden flex items-center gap-2 px-3 py-2 rounded-lg text-white hover:bg-gray-800/50 transition-all"
                aria-label="Toggle menu"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {loading ? (
                <div className="flex items-center space-x-2 sm:space-x-4">
                  <div className="w-20 h-9 bg-gray-800/30 rounded-lg animate-pulse" />
                  <div className="w-20 h-9 bg-gray-800/30 rounded-lg animate-pulse" />
                </div>
              ) : (
                <>
                  {user ? (
                    <UserAvatar
                      onProfileClick={() => setShowProfile(true)}
                      onUserGuideClick={() => setShowUserGuide(true)}
                    />
                  ) : (
                    <>
                      <button
                        onClick={() => setShowSignUp(true)}
                        className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                      >
                        <User className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline">Sign Up</span>
                      </button>
                      <button
                        onClick={() => setShowSignIn(true)}
                        className="flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-lg transition-all shadow-lg shadow-pink-500/30"
                      >
                        <LogIn className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline">Sign In</span>
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {showMobileMenu && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setShowMobileMenu(false)}
          />
          <div className="fixed top-[65px] left-0 right-0 bg-gradient-to-b from-gray-950 to-gray-900 border-b border-purple-500/20 shadow-2xl z-40 md:hidden">
            <nav className="p-4 space-y-2">
              <button
                onClick={() => {
                  router.push('/');
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-sans ${
                  pathname === '/'
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>
              <button
                onClick={() => {
                  router.push('/start-here');
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-sans ${
                  pathname === '/start-here'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                <span>Start Here</span>
              </button>
              <button
                onClick={() => {
                  router.push('/explore');
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-sans ${
                  pathname === '/explore'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Search className="w-5 h-5" />
                <span>Explore</span>
              </button>
              <button
                onClick={() => {
                  router.push('/events');
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-sans ${
                  pathname.startsWith('/events') || pathname === '/create-event'
                    ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Calendar className="w-5 h-5" />
                <span>Events</span>
              </button>
              <button
                onClick={() => {
                  router.push('/notice-board');
                  setShowMobileMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-sans ${
                  pathname.startsWith('/notice-board')
                    ? 'bg-gradient-to-r from-yellow-600 to-yellow-500 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <StickyNote className="w-5 h-5" />
                <span>Notice Board</span>
              </button>
            </nav>
          </div>
        </>
      )}

      {showSignIn && (
        <SignIn
          onClose={() => setShowSignIn(false)}
          onSwitchToSignUp={() => {
            setShowSignIn(false);
            setShowSignUp(true);
          }}
        />
      )}

      {showSignUp && (
        <SignUp
          onClose={() => setShowSignUp(false)}
          onSwitchToSignIn={() => {
            setShowSignUp(false);
            setShowSignIn(true);
          }}
        />
      )}

      {showProfile && (
        <Profile onClose={() => setShowProfile(false)} />
      )}

      {showUserGuide && (
        <UserGuideModal
          isOpen={showUserGuide}
          onClose={() => setShowUserGuide(false)}
        />
      )}
    </>
  );
}