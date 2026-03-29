'use client';

import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick: () => void;
  label?: string;
}

export default function FloatingActionButton({ onClick, label = 'Add Location' }: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 p-3 sm:p-4 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 hover:from-pink-700 hover:via-purple-700 hover:to-blue-700 text-white rounded-full shadow-2xl shadow-pink-500/40 hover:shadow-pink-500/60 hover:scale-110 transition-all group z-40 animate-pulse hover:animate-none"
    >
      <Plus className="w-5 h-5 sm:w-6 sm:h-6 group-hover:rotate-90 transition-transform" />
      <span className="absolute right-full mr-2 sm:mr-3 top-1/2 transform -translate-y-1/2 px-2 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-pink-900/90 to-purple-900/90 backdrop-blur-sm border border-pink-500/40 text-white text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
        {label}
      </span>
    </button>
  );
}