'use client';

import Link from 'next/link';
import { Calendar, ArrowRight } from 'lucide-react';

/**
 * Meetups are no longer a separate concept in the data model -- they're a TYPE
 * of event (`in_person_meetup` or `online_meetup`). All meetup management now
 * lives at /admin/events. This page is kept as a friendly redirect for anyone
 * who has bookmarked the old URL.
 */
export default function MeetupsManagement() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 mb-4">
            <Calendar className="text-emerald-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Meetups now live under Events</h2>
          <p className="text-gray-600 mb-6">
            Meetups are now a type of event in the data model. You&apos;ll find <strong>Online Meetups</strong> and
            <strong> In-Person Meetups</strong> in the Events admin alongside Local Events &mdash; filter by type to
            view just meetups.
          </p>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Go to Events Management
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
