'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Plus, Compass, MapPin, Sparkles } from 'lucide-react';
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
            <button
              onClick={handleFindClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-blue-500 rounded-2xl p-8 sm:p-12 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-900/50"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-cyan-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-6">
                  <div className="bg-gradient-to-br from-blue-600 to-cyan-600 p-6 rounded-2xl shadow-lg group-hover:shadow-blue-500/50 transition-shadow">
                    <Compass className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-white mb-4">
                  Find a Cool Nomad Suggestion
                </h2>

                <p className="text-base sm:text-lg text-gray-300 font-sans mb-6">
                  Discover amazing places, co-working spaces, accommodations, and events shared by fellow nomads around the world
                </p>

                <div className="flex items-center justify-center gap-2 text-blue-400 font-sans font-medium">
                  <Search className="w-5 h-5" />
                  <span>Start Exploring</span>
                </div>
              </div>
            </button>

            <button
              onClick={handleAddClick}
              className="group relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-gray-700 hover:border-cyan-500 rounded-2xl p-8 sm:p-12 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-900/50"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/10 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>

              <div className="relative">
                <div className="flex justify-center mb-6">
                  <div className="bg-gradient-to-br from-cyan-600 to-blue-600 p-6 rounded-2xl shadow-lg group-hover:shadow-cyan-500/50 transition-shadow">
                    <MapPin className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl md:text-4xl font-heading font-bold text-white mb-4">
                  Add a Cool Nomad Suggestion
                </h2>

                <p className="text-base sm:text-lg text-gray-300 font-sans mb-6">
                  Share your discoveries and help other digital nomads find incredible places and experiences
                </p>

                <div className="flex items-center justify-center gap-2 text-cyan-400 font-sans font-medium">
                  <Plus className="w-5 h-5" />
                  <span>Share a Location</span>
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
