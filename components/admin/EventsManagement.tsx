'use client';

import { Calendar } from 'lucide-react';

export default function EventsManagement() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <Calendar className="text-blue-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Events Coming Soon</h2>
          <p className="text-gray-600 mb-6">
            The events management feature is currently under development. Soon you'll be able to create and manage community events for nomads.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
            <h3 className="font-semibold text-blue-900 mb-2">Planned Features:</h3>
            <ul className="space-y-1 text-sm text-blue-800">
              <li>• Create and manage events</li>
              <li>• Set event dates and locations</li>
              <li>• Track RSVPs and attendees</li>
              <li>• Send event notifications</li>
              <li>• Moderate event content</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
