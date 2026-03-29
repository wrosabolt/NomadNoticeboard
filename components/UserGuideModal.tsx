'use client';

import { X, MapPin, Search, Plus, Star, Eye, Shield, Users, BookOpen, Calendar, MessageSquare, Image } from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-400" />
              Welcome to Nomad Notice Board
            </h3>
            <p className="text-gray-300 leading-relaxed mb-3">
              Nomad Notice Board is a community-driven platform where digital nomads share and discover Locations,
              Notices, Events, and Meetups around the world. From coworking spaces to massage therapists,
              from local events to nomad gatherings, find everything recommended by fellow travelers.
            </p>
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
              <p className="text-blue-300 text-sm">
                <strong>Tip:</strong> All uploaded images are automatically compressed for optimal mobile performance,
                so you can share high-quality photos without worrying about slow loading times.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Search className="w-5 h-5 text-cyan-400" />
              Finding Locations
            </h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Search by Location</h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Use the search bar to enter a country and city. The app will automatically detect your location,
                  or you can manually enter any destination. Click search to filter results. The map will zoom to
                  your searched city even if there are no Locations posted there yet, helping you explore new destinations.
                </p>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Filter by Category</h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Select one or more categories to narrow your search. Categories include accommodations,
                  coworking spaces, dining, wellness, activities, and more. Select multiple categories to see
                  Locations that match any of your selected interests.
                </p>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Interactive Map</h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  View all Locations on an interactive map with your current location marked with a gold star.
                  Click markers to see Location details, photos, and information. The map automatically adjusts
                  to show all relevant Locations or zooms to your searched city.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-green-400" />
              Adding Locations
            </h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Share Your Discovery</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-3">
                  Found a great place? Share it with the community! Click the + button in the Explore section
                  to add a new Location. Your photos will be automatically optimized for fast mobile loading.
                </p>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Enter the Location name and full address (required for map placement)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Select multiple categories to help others find your Location</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Add pricing information to help nomads budget (optional)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Write a helpful description with tips and recommendations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Upload multiple photos (automatically compressed to 800KB for optimal performance)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-blue-400 mt-1">•</span>
                    <span>Add contact information or website if applicable</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-400" />
              Ratings & Reviews
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed">
                Help the community by rating Locations you've visited. Your ratings contribute to the overall
                reputation of each Location and help other nomads make informed decisions. Each Location displays
                an average rating based on all user reviews.
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-yellow-400" />
              Notice Board
            </h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Community Bulletin Board</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-3">
                  The Notice Board is your digital community bulletin for quick posts about lost & found items,
                  items for sale, services offered, accommodation swaps, and general announcements. Think of it
                  as a post-it note board at your local cafe, but for the global nomad community.
                </p>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span><strong>Lost & Found:</strong> Post about lost wallets, cameras, or other items</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span><strong>For Sale:</strong> Sell items before moving to your next destination</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span><strong>Services:</strong> Offer or find local services (tutoring, photography, etc.)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span><strong>Accommodation:</strong> Apartment swaps, subletting, roommate searches</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span><strong>General Notices:</strong> Announcements, warnings, helpful tips for the area</span>
                  </li>
                </ul>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Creating a Notice</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-3">
                  Click the yellow + button on the Notice Board page to create a new notice:
                </p>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Write a clear, short title (100 characters max)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Add detailed notice information in the description</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Specify city and country for location context</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Upload up to 3 photos (automatically compressed)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Provide at least one contact method (email, phone, Line, WhatsApp)</span>
                  </li>
                </ul>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Browsing & Filtering</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-3">
                  The Notice Board displays notices in a visual post-it style with recent posts shown first:
                </p>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Search by keywords in title or description</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Filter by city to see notices in specific locations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Filter by country to narrow results</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>Click any notice to view full details, photos, and contact info</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-400 mt-1">•</span>
                    <span>See when notices were posted (e.g., "2 hours ago", "3 days ago")</span>
                  </li>
                </ul>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Managing Your Notices</h4>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Access your posted notices through your profile. You can edit notice details, update photos,
                  modify contact information, or delete notices when they're no longer relevant. Keep your
                  notices up-to-date to help the community stay informed.
                </p>
              </div>
              <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3">
                <p className="text-yellow-300 text-xs">
                  <strong>Tip:</strong> Notices appear on the interactive map in the Explore section, making it
                  easy for nomads to find relevant posts while browsing their area. Your notice location is
                  automatically geocoded from the city and country you specify.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-400" />
              Events
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                Discover and share local events happening in your city. From workshops to cultural festivals,
                stay connected with the local community and fellow nomads.
              </p>
              <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3 mt-3">
                <p className="text-green-300 text-xs">
                  <strong>Coming Soon:</strong> Full event calendar with date filtering, RSVP functionality, and recurring events.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-400" />
              Meetups
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                Connect with other digital nomads in your area. Organize coworking sessions, social gatherings,
                or explore activities together. Build your nomad community wherever you go.
              </p>
              <div className="bg-purple-900/20 border border-purple-500/30 rounded-lg p-3 mt-3">
                <p className="text-purple-300 text-xs">
                  <strong>Coming Soon:</strong> Dedicated meetup scheduling, group chat, and attendee management features.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Eye className="w-5 h-5 text-cyan-400" />
              Browse & Explore Modes
            </h3>
            <div className="space-y-4">
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Explore - Location Discovery</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-2">
                  The primary way to discover physical Locations. Use the interactive map and location-based search
                  to find coworking spaces, cafes, activities, and services in any city around the world.
                </p>
                <ul className="space-y-1 text-gray-300 text-xs mt-2">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Map view with all Locations marked</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Search by city and country</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Filter by multiple categories</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Add new Locations with the + button</span>
                  </li>
                </ul>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">Browse - Notices</h4>
                <p className="text-gray-300 text-sm leading-relaxed mb-2">
                  View community Notices, classifieds, and listings. Perfect for buying/selling items,
                  finding services, or posting opportunities that don't have a fixed physical location.
                </p>
                <ul className="space-y-1 text-gray-300 text-xs mt-2">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>List view of all Notices</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Search and filter by keywords</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Filter by category and price range</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Post your own Notice ads</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-pink-400" />
              Your Profile
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                Customize your profile and manage your contributions:
              </p>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-1">•</span>
                  <span>Upload a custom avatar (automatically compressed)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-1">•</span>
                  <span>Set your unique username visible to the community</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-1">•</span>
                  <span>Add your specialty (e.g., "Yoga Instructor", "Web Developer")</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-1">•</span>
                  <span>View and edit all your posted Locations and Notices</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-pink-400 mt-1">•</span>
                  <span>Track your contributions and community impact</span>
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Image className="w-5 h-5 text-indigo-400" />
              Image Optimization
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                All images uploaded to Nomad Notice Board are automatically optimized for mobile performance:
              </p>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-1">•</span>
                  <span>Compressed to maximum 800KB per image for fast loading</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-1">•</span>
                  <span>Resized to 1600px maximum dimension while maintaining quality</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-1">•</span>
                  <span>WebP format used when supported for 30% smaller file sizes</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-400 mt-1">•</span>
                  <span>No action needed - compression happens automatically on upload</span>
                </li>
              </ul>
              <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-lg p-3 mt-3">
                <p className="text-indigo-300 text-xs">
                  <strong>Note:</strong> This ensures fast app performance even in areas with slower internet connections,
                  making the platform accessible to nomads worldwide.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-400" />
              Community Guidelines
            </h3>
            <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span>Be honest and authentic in your reviews and recommendations</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span>Respect other community members and their contributions</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span>Keep information accurate and up-to-date</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span>Report any inappropriate content or outdated information</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-400 mt-1">•</span>
                  <span>Help fellow nomads by sharing your genuine experiences</span>
                </li>
              </ul>
            </div>
          </section>

          <div className="text-center pt-4 pb-2">
            <p className="text-gray-400 text-sm">
              Have questions or suggestions? We'd love to hear from you!
            </p>
            <p className="text-gray-500 text-xs mt-2">
              Happy exploring, nomad! 🌍
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
