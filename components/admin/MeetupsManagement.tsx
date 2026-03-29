'use client';

import { MessageSquare } from 'lucide-react';

export default function MeetupsManagement() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-pink-100 mb-4">
            <MessageSquare className="text-pink-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Meetups Coming Soon</h2>
          <p className="text-gray-600 mb-6">
            The meetups management feature is currently under development. Soon you'll be able to organize and manage casual meetups for the nomad community.
          </p>
          <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 text-left">
            <h3 className="font-semibold text-pink-900 mb-2">Planned Features:</h3>
            <ul className="space-y-1 text-sm text-pink-800">
              <li>• Organize casual meetups</li>
              <li>• Set meeting points and times</li>
              <li>• Chat with attendees</li>
              <li>• Manage group size limits</li>
              <li>• Moderate meetup content</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
