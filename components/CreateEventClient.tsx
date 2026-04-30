'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, CheckCircle, Calendar } from 'lucide-react';
import Header from './Header';
import CreateEvent from './CreateEvent';
import { useAuth } from '../contexts/AuthContext';
import { EventType } from '../types/database.types';

function isEventType(value: string | null): value is EventType {
  return value === 'online_meetup' || value === 'in_person_meetup' || value === 'local_event';
}

function CreateEventPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const typeParam = searchParams?.get('type');
  const initialType: EventType = isEventType(typeParam) ? typeParam : 'in_person_meetup';

  const handleSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => router.push('/events'), 1800);
  };

  const handleBack = () => router.push('/');

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {showSuccess ? (
            <div className="flex items-center justify-center min-h-[60vh]">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-600/20 border-2 border-green-500 rounded-full mb-6 animate-bounce">
                  <CheckCircle className="w-10 h-10 text-green-400" />
                </div>
                <h2 className="text-3xl font-heading font-bold text-white mb-2">
                  Event Created!
                </h2>
                <p className="text-gray-300 font-sans">
                  Taking you to the events page...
                </p>
              </div>
            </div>
          ) : (
            <>
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm font-sans mb-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to home</span>
              </button>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 bg-green-600/20 border border-green-500/30 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-green-400" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-heading font-bold bg-gradient-to-r from-green-400 to-teal-400 bg-clip-text text-transparent">
                  Create an Event
                </h1>
              </div>
              <p className="text-gray-400 font-sans mb-8">
                Pick the type, fill in the details, and you&apos;re live for the community.
              </p>

              <div className="bg-gray-900/50 border border-gray-700 rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
                <CreateEvent
                  initialType={initialType}
                  onClose={handleBack}
                  onSuccess={handleSuccess}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function CreateEventClient() {
  return (
    <Suspense fallback={null}>
      <CreateEventPageInner />
    </Suspense>
  );
}
