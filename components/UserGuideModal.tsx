'use client';

import { X, BookOpen } from 'lucide-react';
import UserGuideContent from './UserGuideContent';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Pop-up version of the User Guide, opened from the avatar drop-down.
 * The full-page version lives at /start-here and uses the same UserGuideContent
 * component so updates only need to be made once.
 */
export default function UserGuideModal({ isOpen, onClose }: UserGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-gray-900 border-b border-gray-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/30 rounded-lg flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">User Guide</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-gray-800"
            aria-label="Close user guide"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <UserGuideContent />
      </div>
    </div>
  );
}
