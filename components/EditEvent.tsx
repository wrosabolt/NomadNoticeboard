'use client';

import { X, Calendar } from 'lucide-react';
import CreateEvent from './CreateEvent';
import { NomadEventWithDetails } from '../types/database.types';

interface EditEventProps {
  event: NomadEventWithDetails;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Modal wrapper around the CreateEvent form, used to edit an existing event.
 * Reuses the same form code via CreateEvent's `existingEvent` prop, which
 * pre-fills fields and switches submit to UPDATE.
 */
export default function EditEvent({ event, onClose, onSuccess }: EditEventProps) {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-end sm:items-center justify-center sm:p-4">
      <div
        className="bg-gray-900 border border-gray-800 rounded-t-3xl sm:rounded-xl w-full sm:max-w-3xl sm:max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600/20 border border-green-500/30 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-400" />
            </div>
            <h2 className="text-xl font-bold text-white">Edit Event</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
            aria-label="Close edit event"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <CreateEvent
            existingEvent={event}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        </div>
      </div>
    </div>
  );
}
