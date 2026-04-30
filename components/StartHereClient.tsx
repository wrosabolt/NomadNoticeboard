'use client';

import { BookOpen, Sparkles } from 'lucide-react';
import Header from './Header';
import UserGuideContent from './UserGuideContent';

/**
 * Full-page version of the User Guide, accessed from the "Start Here" tab in
 * the top navigation. Uses the same UserGuideContent component as the modal
 * so there is one source of truth for the guide copy.
 */
export default function StartHereClient() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/30 rounded-full mb-4">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-blue-400 text-sm font-medium font-sans">New here? Start with this guide</span>
            </div>
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-12 h-12 bg-blue-600/20 border border-blue-500/30 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
                Start Here
              </h1>
            </div>
            <p className="text-gray-300 text-base sm:text-lg font-sans max-w-2xl mx-auto">
              Everything you need to know to get the most out of Nomad Notice Board &mdash; finding locations,
              creating events, posting notices, and connecting with fellow digital nomads.
            </p>
          </div>

          <div className="bg-gray-900/50 border border-gray-700 rounded-2xl backdrop-blur-sm">
            <UserGuideContent />
          </div>
        </div>
      </main>
    </div>
  );
}
