'use client';

import { MapPin, Search, Plus, Star, Eye, Shield, Users, Calendar, MessageSquare, Image } from 'lucide-react';

/**
 * The body of the User Guide — sections describing how to use the app.
 * Used in two places:
 *   - UserGuideModal.tsx (pop-up version, opened from the avatar menu)
 *   - app/start-here/page.tsx (full-page version, opened from the "Start Here" nav tab)
 *
 * Edit the sections here once, both places update.
 */
export default function UserGuideContent() {
  return (
    <div className="p-6 space-y-8">
      <section>
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue-400" />
          Welcome to Nomad Notice Board
        </h3>
        <p className="text-gray-300 leading-relaxed mb-3">
          Nomad Notice Board is a community-driven platform where digital nomads share and discover Locations,
          Events, and Notices around the world. From coworking spaces to massage therapists, from local
          parties to online meetups, find everything recommended by fellow travelers.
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
          <Eye className="w-5 h-5 text-purple-400" />
          Getting Around
        </h3>
        <div className="space-y-4">
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">The Home Screen</h4>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">
              When you sign in, the home screen asks <em>&ldquo;What are we doing today?&rdquo;</em> and gives
              you four big action cards:
            </p>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span><strong>Find a Cool Nomad Location</strong> &mdash; explore the map of coworking spaces, cafes, accommodation, and more.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                <span><strong>Add a Cool Nomad Location</strong> &mdash; share a place you&apos;ve discovered with the community.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>Create an Event</strong> &mdash; an online meetup, in-person meetup, or local event.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span><strong>Post a Notice</strong> &mdash; lost &amp; found, items for sale, services, accommodation swaps, and more.</span>
              </li>
            </ul>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">The Top Navigation</h4>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">
              The bar across the top is your shortcut to every part of the app:
            </p>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-pink-400 mt-1">•</span>
                <span><strong>Home</strong> &mdash; back to the four action cards.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-1">•</span>
                <span><strong>Start Here</strong> &mdash; this guide. Bookmark it.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span><strong>Explore</strong> &mdash; the interactive map of locations.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>Events</strong> &mdash; upcoming online meetups, in-person meetups, and local events.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span><strong>Notice Board</strong> &mdash; the community bulletin in post-it style.</span>
              </li>
            </ul>
            <p className="text-gray-400 text-xs leading-relaxed mt-3">
              On smaller screens (phones, narrow windows), these tabs collapse into a hamburger menu in the
              top-right corner. Tap it to see the same options.
            </p>
          </div>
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
              Found a great place? Share it with the community. There are two quick ways to start:
            </p>
            <ul className="space-y-2 text-gray-300 text-sm mb-3">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                <span>From the home screen, click the <strong>Add a Cool Nomad Location</strong> card.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 mt-1">•</span>
                <span>While browsing the map on the <strong>Explore</strong> tab, click the floating <strong>+</strong> button (bottom-right).</span>
              </li>
            </ul>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">Then fill in the details:</p>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Enter the Location name (e.g. <em>&ldquo;Hubud Coworking&rdquo;</em>)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Enter the full address &mdash; <strong>include the city and country</strong> (e.g. <em>&ldquo;Nimman Rd Lane 9, Chiang Mai, Thailand&rdquo;</em>). This helps the map find your location and lets fellow nomads search by city.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Select multiple categories to help others find your Location</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Write a helpful description with tips and recommendations</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Upload multiple photos (automatically compressed to 800KB for fast loading)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400 mt-1">•</span>
                <span>Add contact information or website if applicable</span>
              </li>
            </ul>
          </div>
          <div className="bg-cyan-900/20 border border-cyan-500/30 rounded-lg p-3">
            <p className="text-cyan-300 text-xs">
              <strong>Why the city in the address matters:</strong> the app uses your address to drop a pin on
              the map and to match it to searches like &ldquo;Chiang Mai, Thailand.&rdquo; A street name on its
              own won&apos;t cut it &mdash; nobody will find your place.
            </p>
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
            Help the community by rating Locations you&apos;ve visited. Your ratings contribute to the overall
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
              The Notice Board is your digital community bulletin for quick posts about lost &amp; found items,
              items for sale, services offered, accommodation swaps, and general announcements. Think of it
              as a post-it note board at your local cafe, but for the global nomad community.
            </p>
            <div className="bg-yellow-900/20 border border-yellow-500/40 rounded-lg p-3 mb-3">
              <p className="text-yellow-200 text-sm">
                <strong>Heads up:</strong> notices are <strong>automatically removed after 60 days</strong>
                (along with any photos) to keep the board fresh and relevant. If yours is still relevant
                after that, just post it again. Full details further down.
              </p>
            </div>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span><strong>Lost &amp; Found:</strong> Post about lost wallets, cameras, or other items</span>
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
              Two easy ways to start:
            </p>
            <ul className="space-y-2 text-gray-300 text-sm mb-3">
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span>From the home screen, click the <strong>Post a Notice</strong> card &mdash; the form opens straight away.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span>From the <strong>Notice Board</strong> tab, click the floating <strong>yellow +</strong> button (bottom-right).</span>
              </li>
            </ul>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">Then fill in the details:</p>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span>Write a clear, short title (100 characters max)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-yellow-400 mt-1">•</span>
                <span>Add the full notice details in the description</span>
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
            <h4 className="font-semibold text-white mb-2">Browsing &amp; Filtering</h4>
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
                <span>See when notices were posted (e.g., &ldquo;2 hours ago&rdquo;, &ldquo;3 days ago&rdquo;)</span>
              </li>
            </ul>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Managing Your Notices</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              Access your posted notices through your profile. You can edit notice details, update photos,
              modify contact information, or delete notices when they&apos;re no longer relevant. Keep your
              notices up-to-date to help the community stay informed.
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Automatic Cleanup</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              To keep the Notice Board fresh and relevant, posts are <strong>automatically deleted 60 days
              after they&apos;re posted</strong>, including any photos attached. Notices are time-sensitive
              by nature (lost things get found, items get sold, services move on), so this stops the board
              from filling up with stale posts and removes old contact details from the database. If your
              notice is still relevant after that, just post it again.
            </p>
          </div>
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3">
            <p className="text-yellow-300 text-xs">
              <strong>Tip:</strong> Notices appear on the Notice Board page where nomads can browse posts by
              city or category. Your notice location is automatically geocoded from the city and country you specify.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-green-400" />
          Events &amp; Meetups
        </h3>
        <div className="space-y-4">
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Three Types of Events</h4>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>Online Meetup:</strong> Virtual gatherings on Zoom, Meet, Discord, etc. Open to nomads worldwide regardless of location.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>In-Person Meetup:</strong> Coworking sessions, coffee catch-ups, or social gatherings with a specific venue.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>Local Event:</strong> Community happenings such as parties, cultural festivals, or workshops in the area.</span>
              </li>
            </ul>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Creating an Event</h4>
            <p className="text-gray-300 text-sm leading-relaxed mb-3">
              From the home screen, click the <strong>Create an Event</strong> card. Pick the event type at the
              top of the form (Online / In-Person / Local), then fill in the details:
            </p>
            <ul className="space-y-2 text-gray-300 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span>Title and a description of what to expect</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span>Start date and time (required); end date and time (optional &mdash; useful for multi-day events)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span>City and country (use &ldquo;Global&rdquo; for online events open worldwide)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span>Cover image (auto-compressed to 800KB)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span>At least one contact detail &mdash; email or phone &mdash; so attendees can reach the host</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>Online events:</strong> meeting URL (Zoom, Meet, Discord, etc.) and optional platform name</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-400 mt-1">•</span>
                <span><strong>In-person and local events:</strong> venue name (optional) and full address (required)</span>
              </li>
            </ul>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Browsing Events</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              Click the <strong>Events</strong> tab in the top nav to see upcoming events as cards, with cover
              image, type badge, time, and location at a glance. Filter by type (All / Online / In-Person / Local)
              or search by title, city, or country. Click any card to see the full event page with the host&apos;s
              contact details and, for online events, a one-click <strong>Open Meeting Link</strong> button.
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Editing &amp; Deleting Your Events</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              Click your avatar (top right) to open your <strong>Profile</strong>, then switch to the
              <strong> Events</strong> tab. You&apos;ll see every event you&apos;ve hosted with edit and delete
              buttons. Past events show a small &ldquo;Past&rdquo; tag. Editing opens the same form you used to
              create the event, with everything pre-filled.
            </p>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Automatic Cleanup</h4>
            <p className="text-gray-300 text-sm leading-relaxed">
              To keep the Events tab fresh, events are automatically removed <strong>24 hours after they
              finish</strong>. If you didn&apos;t set an end time, that&apos;s 24 hours after the start time.
              No action needed on your part &mdash; old events just disappear so the community always sees
              what&apos;s relevant now.
            </p>
          </div>
          <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3">
            <p className="text-green-300 text-xs">
              <strong>On the map:</strong> in-person meetups and local events appear as green pins on the
              Explore map alongside locations, so you can spot what&apos;s happening nearby while browsing.
              Click a green pin to jump straight to the event details. Online meetups don&apos;t get a pin
              (no physical place to point at) &mdash; find those on the Events tab.
            </p>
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
              <span>Add your specialty (e.g., &quot;Yoga Instructor&quot;, &quot;Web Developer&quot;)</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-pink-400 mt-1">•</span>
              <span>View and edit all your posted Locations, Notices, and Events</span>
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
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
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
          Have questions or suggestions? We&apos;d love to hear from you!
        </p>
        <p className="text-gray-500 text-xs mt-2">
          Happy exploring, nomad! 🌍
        </p>
      </div>
    </div>
  );
}
