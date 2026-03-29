'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import Header from './Header';
import AddLocation from './AddLocation';
import { useAuth } from '../contexts/AuthContext';

export default function AddLocationClient() {
  const router = useRouter();
  const { user } = useAuth();
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/');
    }
  }, [user, router]);

  if (!user) {
    return null;
  }

  const handleSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => {
      router.push('/explore');
    }, 2000);
  };

  const handleBack = () => {
    router.push('/explore');
  };

  return (
    <div className="min-h-screen">
      <Header />

      {showSuccess ? (
        <div className="flex items-center justify-center min-h-[80vh]">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-600/20 border-2 border-green-500 rounded-full mb-6 animate-bounce">
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-3xl font-heading font-bold text-white mb-2">
              Location Added Successfully!
            </h2>
            <p className="text-gray-300 font-sans">
              Redirecting you to explore...
            </p>
          </div>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6 font-sans"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Explore
          </button>

          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-heading font-bold text-white mb-3">
              Add a Location
            </h1>
            <p className="text-lg text-gray-300 font-sans">
              Share an awesome place you have discovered with the nomad community
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AddLocation onClose={handleBack} onSuccess={handleSuccess} />
            </div>

            <div className="space-y-6">
              <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
                <h3 className="text-xl font-heading font-bold text-white mb-4">
                  Tips for Great Submissions
                </h3>
                <ul className="space-y-3 text-gray-300 font-sans text-sm">
                  <li className="flex gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Be specific about the location and address</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Add clear, high-quality photos</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Select relevant categories for the location</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Verify the address is accurate</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Upload photos that showcase the location</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
