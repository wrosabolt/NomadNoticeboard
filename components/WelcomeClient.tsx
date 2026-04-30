'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plus, Compass, MapPin, Sparkles, Calendar, StickyNote } from 'lucide-react';
import Header from './Header';
import SignIn from './SignIn';
import SignUp from './SignUp';
import { useVisitTracker } from '../hooks/useVisitTracker';
import { useAuth } from '../contexts/AuthContext';

export default function WelcomeClient() {
  const router = useRouter();
  const { visitCount, showWelcome, loading: visitLoading } = useVisitTracker();
  const { user, loading: authLoading } = useAuth();
  const [showSignIn, setShowSignIn] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  const handleFindClick = () => {
    if (!user) {
      setRedirectPath('/explore');
      setShowSignIn(true);
      return;
    }
    router.push('/explore');
  };

  const handleAddClick = () => {
    if (!user) {
      setRedirectPath('/add');
      setShowSignIn(true);
      return;
    }
    router.push('/add');
  };

  const handleCreateEventClick = () => {
    if (!user) {
      setRedirectPath('/create-event');
      setShowSignIn(true);
      return;
    }
    router.push('/create-event');
  };

  const handlePostNoticeClick = () => {
    // Take the user to /notice-board with ?action=post so the post form
    // auto-opens. Saves a click on top of the existing FAB.
    if (!user) {
      setRedirectPath('/notice-board?action=post');
      setShowSignIn(true);
      return;
    }
    router.push('/notice-board?action=post');
  };

  const handleSignInSuccess = () => {
    setShowSignIn(false);
    if (redirectPath) {
      router.push(redirectPath);
      setRedirectPath(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-6xl w-full">
          {showWelcome && !visitLoading && !authLoading && (
            <div className="mb-8 sm:mb-12 text-center animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-full mb-4">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span className="text-blue-400 text-sm font-medium">
                  {visitCount === 1 ? 'Welcome for the first time!' : `Visit #${visitCount} - Welcome back!`}
                </span>
              </div>
            </div>
          )}

          <div className="text-center mb-12 sm:mb-16">
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-heading font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent mb-4 sm:mb-6">
              Welcome to Nomad Notice Board
            </h1>
            <p className="text-xl sm:text-2xl md:text-3xl text-gray-300 font-sans">
              What are we doing today?
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-8 max-w-5xl mx-auto">
            <button
              onClick={handleFindClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-blue-500 rounded-2xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-900/50 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-cyan-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-5">
                  <div className="bg-gradient-to-br from-blue-600 to-cyan-600 p-5 rounded-2xl shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
                    <Compass className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-white mb-3 text-center">
                  Find a Cool Nomad Location
                </h2>

                <p className="text-sm sm:text-base text-gray-300 font-sans mb-5 text-center">
                  Discover coworking spaces, accommodations, cafes, and more shared by nomads around the world.
                </p>

                <div className="flex items-center justify-center gap-2 text-blue-400 font-sans font-medium">
                  <Search className="w-5 h-5" />
                  <span>Start Exploring</span>
                </div>
              </div>
            </button>

            <button
              onClick={handleAddClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-cyan-500 rounded-2xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-900/50 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-5">
                  <div className="bg-gradient-to-br from-cyan-600 to-blue-600 p-5 rounded-2xl shadow-lg group-hover:shadow-cyan-500/50 transition-shadow">
                    <MapPin className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-white mb-3 text-center">
                  Add a Cool Nomad Location
                </h2>

                <p className="text-sm sm:text-base text-gray-300 font-sans mb-5 text-center">
                  Share your discoveries and help other digital nomads find incredible places and experiences.
                </p>

                <div className="flex items-center justify-center gap-2 text-cyan-400 font-sans font-medium">
                  <Plus className="w-5 h-5" />
                  <span>Share a Location</span>
                </div>
              </div>
            </button>

            <button
              onClick={handleCreateEventClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-green-500 rounded-2xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-900/50 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-green-600/10 to-teal-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-5">
                  <div className="bg-gradient-to-br from-green-600 to-teal-600 p-5 rounded-2xl shadow-lg group-hover:shadow-green-500/50 transition-shadow">
                    <Calendar className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-white mb-3 text-center">
                  Create an Event
                </h2>

                <p className="text-sm sm:text-base text-gray-300 font-sans mb-5 text-center">
                  Online meetup, in-person meetup, or local event &mdash; rally the nomad community around what you&apos;re hosting.
                </p>

                <div className="flex items-center justify-center gap-2 text-green-400 font-sans font-medium">
                  <Calendar className="w-5 h-5" />
                  <span>Pick a Type &amp; Go</span>
                </div>
              </div>
            </button>

            <button
              onClick={handlePostNoticeClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-yellow-500 rounded-2xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-yellow-900/50 text-left"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/10 to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-5">
                  <div className="bg-gradient-to-br from-yellow-600 to-amber-600 p-5 rounded-2xl shadow-lg group-hover:shadow-yellow-500/50 transition-shadow">
                    <StickyNote className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl md:text-3xl font-heading font-bold text-white mb-3 text-center">
                  Post a Notice
                </h2>

                <p className="text-sm sm:text-base text-gray-300 font-sans mb-5 text-center">
                  Lost &amp; found, items for sale, services, accommodation swaps &mdash; pin it on the community board.
                </p>

                <div className="flex items-center justify-center gap-2 text-yellow-400 font-sans font-medium">
                  <Plus className="w-5 h-5" />
                  <span>Pin a Notice</span>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-400 text-sm sm:text-base font-sans italic">
              &ldquo;The world is a book, and those who do not travel read only one page.&rdquo;
            </p>
          </div>
        </div>
      </main>

      {showSignIn && (
        <SignIn
          onClose={() => {
            setShowSignIn(false);
            setRedirectPath(null);
          }}
          onSwitchToSignUp={() => {
            setShowSignIn(false);
            setShowSignUp(true);
          }}
          onSuccess={handleSignInSuccess}
        />
      )}

      {showSignUp && (
        <SignUp
          onClose={() => {
            setShowSignUp(false);
            setRedirectPath(null);
          }}
          onSwitchToSignIn={() => {
            setShowSignUp(false);
            setShowSignIn(true);
          }}
          onSuccess={handleSignInSuccess}
        />
      )}
    </div>
  );
}
