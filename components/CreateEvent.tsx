'use client';

import { useState, useRef } from 'react';
import {
  X,
  Camera,
  AlertCircle,
  Loader2,
  Upload,
  Calendar,
  MapPin,
  Globe,
  Users,
  Mail,
  Phone,
  Link as LinkIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { compressImage } from '../utils/imageCompression';
import {
  EventType,
  EVENT_TYPE_LABELS,
  EVENT_TYPE_DESCRIPTIONS,
  NomadEventWithDetails,
} from '../types/database.types';

interface CreateEventProps {
  onClose: () => void;
  onSuccess: () => void;
  /** Optional pre-selected event type (e.g. when arriving from a type-specific entry point). */
  initialType?: EventType;
  /**
   * If provided, the form runs in EDIT mode: fields are pre-filled from this
   * event, type chooser is locked, cover image is optional (existing one stays
   * unless replaced), and submit calls UPDATE instead of INSERT.
   */
  existingEvent?: NomadEventWithDetails;
}

interface FormState {
  type: EventType;
  title: string;
  description: string;
  start_at: string;
  end_at: string;
  city: string;
  country: string;
  venue_name: string;
  venue_address: string;
  online_url: string;
  online_platform: string;
  contact_email: string;
  contact_phone: string;
}

const EMPTY_FORM = (initialType: EventType): FormState => ({
  type: initialType,
  title: '',
  description: '',
  start_at: '',
  end_at: '',
  city: '',
  country: '',
  venue_name: '',
  venue_address: '',
  online_url: '',
  online_platform: '',
  contact_email: '',
  contact_phone: '',
});

/**
 * Convert an ISO timestamp to the "YYYY-MM-DDTHH:mm" format expected by
 * <input type="datetime-local">. Returns empty string for null/undefined.
 */
function toDatetimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  // toISOString gives UTC; we want local time formatted for the input
  const tzOffsetMs = d.getTimezoneOffset() * 60_000;
  const local = new Date(d.getTime() - tzOffsetMs);
  return local.toISOString().slice(0, 16);
}

function formFromExistingEvent(event: NomadEventWithDetails): FormState {
  return {
    type: event.type,
    title: event.title ?? '',
    description: event.description ?? '',
    start_at: toDatetimeLocalValue(event.start_at),
    end_at: toDatetimeLocalValue(event.end_at),
    city: event.city ?? '',
    country: event.country ?? '',
    venue_name: event.venue_name ?? '',
    venue_address: event.venue_address ?? '',
    online_url: event.online_url ?? '',
    online_platform: event.online_platform ?? '',
    contact_email: event.contact_email ?? '',
    contact_phone: event.contact_phone ?? '',
  };
}

export default function CreateEvent({ onClose, onSuccess, initialType = 'in_person_meetup', existingEvent }: CreateEventProps) {
  const { user } = useAuth();
  const isEditMode = Boolean(existingEvent);
  const [form, setForm] = useState<FormState>(
    existingEvent ? formFromExistingEvent(existingEvent) : EMPTY_FORM(initialType)
  );
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    existingEvent?.images?.[0] ?? null
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const isOnline = form.type === 'online_meetup';
  const needsVenue = form.type === 'in_person_meetup' || form.type === 'local_event';

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeChange = (type: EventType) => {
    setForm((prev) => ({ ...prev, type }));
    setErrors([]);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setCoverImage(null);
    setCoverPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const uploadCover = async (): Promise<string | null> => {
    if (!coverImage || !user) return null;
    const compressed = await compressImage(coverImage);
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from('event-images')
      .upload(fileName, compressed, { cacheControl: '3600', upsert: false });
    if (uploadError) {
      throw new Error(`Cover image upload failed: ${uploadError.message}`);
    }
    const { data: publicUrlData } = supabase.storage.from('event-images').getPublicUrl(fileName);
    return publicUrlData?.publicUrl ?? null;
  };

  /**
   * Geocode a venue address to lat/lng so the event can be pinned on the map.
   * Returns null if the address can't be geocoded (the event still saves, just
   * without map coordinates).
   */
  const geocodeVenue = async (address: string): Promise<{ lat: number; lng: number } | null> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) return null;
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
      );
      const data = await response.json();
      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const loc = data.results[0].geometry.location;
        return { lat: loc.lat, lng: loc.lng };
      }
      return null;
    } catch (err) {
      console.error('Geocoding error:', err);
      return null;
    }
  };

  const validate = (): string[] => {
    const issues: string[] = [];
    if (!form.title.trim()) issues.push('Title is required.');
    if (!form.description.trim()) issues.push('Description is required.');
    if (!form.start_at) issues.push('Start date and time are required.');
    if (form.end_at && form.start_at && new Date(form.end_at) <= new Date(form.start_at)) {
      issues.push('End time must be after start time.');
    }
    if (!form.city.trim()) issues.push('City is required (use "Global" for online events open worldwide).');
    if (!form.country.trim()) issues.push('Country is required (use "Global" for online events open worldwide).');
    if (!form.contact_email.trim() && !form.contact_phone.trim()) {
      issues.push('Provide at least one contact method - email or phone.');
    }
    if (form.contact_email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email.trim())) {
      issues.push('Please enter a valid contact email.');
    }
    if (isOnline && !form.online_url.trim()) {
      issues.push('Online events need a meeting URL (Zoom, Meet, Discord, etc.).');
    }
    if (isOnline && form.online_url.trim() && !/^https?:\/\//i.test(form.online_url.trim())) {
      issues.push('Meeting URL should start with https:// (or http://).');
    }
    if (needsVenue && !form.venue_address.trim()) {
      issues.push('In-person and local events need a venue address.');
    }
    // In edit mode, the existing cover image counts. Only require an upload if
    // we're creating a new event, or if the existing event somehow has no image.
    const hasExistingCover = isEditMode && existingEvent?.images && existingEvent.images.length > 0;
    if (!coverImage && !hasExistingCover) {
      issues.push('A cover image is required.');
    }
    return issues;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrors(['You must be signed in to create an event.']);
      return;
    }

    const issues = validate();
    if (issues.length > 0) {
      setErrors(issues);
      return;
    }

    setErrors([]);
    setLoading(true);

    try {
      // Upload a new cover image only if the user picked one. In edit mode
      // without a new pick, keep the existing cover image URL.
      let coverUrl: string | null = null;
      if (coverImage) {
        coverUrl = await uploadCover();
      } else if (isEditMode && existingEvent?.images?.[0]) {
        coverUrl = existingEvent.images[0];
      }

      // For in-person and local events, geocode the venue address so the event
      // can be pinned on the Explore map. If the geocoder is unavailable or
      // doesn't recognise the address, the event still saves - it just won't
      // appear on the map until edited.
      let coords: { lat: number; lng: number } | null = null;
      if (needsVenue && form.venue_address.trim()) {
        const fullAddress = `${form.venue_address.trim()}, ${form.city.trim()}, ${form.country.trim()}`;
        coords = await geocodeVenue(fullAddress);
      }

      const payload = {
        type: form.type,
        title: form.title.trim(),
        description: form.description.trim(),
        author_id: user.id,
        start_at: new Date(form.start_at).toISOString(),
        end_at: form.end_at ? new Date(form.end_at).toISOString() : null,
        city: form.city.trim(),
        country: form.country.trim(),
        venue_name: needsVenue ? form.venue_name.trim() || null : null,
        venue_address: needsVenue ? form.venue_address.trim() : null,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        online_url: isOnline ? form.online_url.trim() : null,
        online_platform: isOnline ? form.online_platform.trim() || null : null,
        contact_email: form.contact_email.trim() || null,
        contact_phone: form.contact_phone.trim() || null,
        images: coverUrl ? [coverUrl] : [],
        is_active: true,
      };

      if (isEditMode && existingEvent) {
        const { error: updateError } = await supabase
          .from('events')
          .update(payload)
          .eq('id', existingEvent.id);
        if (updateError) {
          throw new Error(updateError.message);
        }
      } else {
        const { error: insertError } = await supabase.from('events').insert(payload);
        if (insertError) {
          throw new Error(insertError.message);
        }
      }

      onSuccess();
    } catch (err) {
      console.error('Error saving event:', err);
      setErrors([err instanceof Error ? err.message : 'Failed to save event.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Type chooser */}
      <div>
        <label className="block text-sm font-sans font-medium text-gray-300 mb-3">
          Event type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.keys(EVENT_TYPE_LABELS) as EventType[]).map((type) => {
            const isActive = form.type === type;
            const Icon = type === 'online_meetup' ? Globe : type === 'in_person_meetup' ? Users : Calendar;
            return (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeChange(type)}
                className={`flex flex-col items-start gap-2 p-4 rounded-xl border-2 transition-all text-left ${
                  isActive
                    ? 'border-green-500 bg-green-900/20 shadow-lg shadow-green-500/20'
                    : 'border-gray-700 bg-gray-900/50 hover:border-gray-500'
                }`}
              >
                <div className={`flex items-center gap-2 ${isActive ? 'text-green-300' : 'text-gray-300'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-semibold">{EVENT_TYPE_LABELS[type]}</span>
                </div>
                <span className="text-xs text-gray-400 leading-relaxed">
                  {EVENT_TYPE_DESCRIPTIONS[type]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="bg-red-900/20 border border-red-500/40 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <ul className="text-red-300 text-sm space-y-1">
            {errors.map((err, i) => (
              <li key={i}>• {err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-sans font-medium text-gray-300 mb-2">
          Event title <span className="text-red-400">*</span>
        </label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          maxLength={120}
          placeholder="Sunday Coworking Sunset Coffee"
          className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-sans font-medium text-gray-300 mb-2">
          What's it about? <span className="text-red-400">*</span>
        </label>
        <textarea
          id="description"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          rows={4}
          placeholder="Bring your laptop, bring your ideas. We'll be at the cafe from 4 - 7pm. All welcome."
          className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
        />
      </div>

      {/* Date and time */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="start_at" className="block text-sm font-sans font-medium text-gray-300 mb-2">
            Starts <span className="text-red-400">*</span>
          </label>
          <input
            id="start_at"
            type="datetime-local"
            value={form.start_at}
            onChange={(e) => update('start_at', e.target.value)}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
          />
        </div>
        <div>
          <label htmlFor="end_at" className="block text-sm font-sans font-medium text-gray-300 mb-2">
            Ends (optional)
          </label>
          <input
            id="end_at"
            type="datetime-local"
            value={form.end_at}
            onChange={(e) => update('end_at', e.target.value)}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-green-500"
          />
        </div>
      </div>

      {/* City and country */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-sans font-medium text-gray-300 mb-2">
            City <span className="text-red-400">*</span>
          </label>
          <input
            id="city"
            type="text"
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
            placeholder={isOnline ? 'Chiang Mai (host city) or Global' : 'Chiang Mai'}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
          />
        </div>
        <div>
          <label htmlFor="country" className="block text-sm font-sans font-medium text-gray-300 mb-2">
            Country <span className="text-red-400">*</span>
          </label>
          <input
            id="country"
            type="text"
            value={form.country}
            onChange={(e) => update('country', e.target.value)}
            placeholder={isOnline ? 'Thailand or Global' : 'Thailand'}
            className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
          />
        </div>
      </div>

      {/* Type-specific block: Online */}
      {isOnline && (
        <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-green-300 font-semibold">
            <LinkIcon className="w-5 h-5" />
            <span>Online meeting details</span>
          </div>
          <div>
            <label htmlFor="online_url" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Meeting URL <span className="text-red-400">*</span>
            </label>
            <input
              id="online_url"
              type="url"
              value={form.online_url}
              onChange={(e) => update('online_url', e.target.value)}
              placeholder="https://zoom.us/j/123456789"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label htmlFor="online_platform" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Platform (optional)
            </label>
            <input
              id="online_platform"
              type="text"
              value={form.online_platform}
              onChange={(e) => update('online_platform', e.target.value)}
              placeholder="Zoom, Google Meet, Discord, Teams..."
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
        </div>
      )}

      {/* Type-specific block: In-person / local */}
      {needsVenue && (
        <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-green-300 font-semibold">
            <MapPin className="w-5 h-5" />
            <span>Venue details</span>
          </div>
          <div>
            <label htmlFor="venue_name" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Venue name (optional)
            </label>
            <input
              id="venue_name"
              type="text"
              value={form.venue_name}
              onChange={(e) => update('venue_name', e.target.value)}
              placeholder="Nimman Coffee Roasters"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label htmlFor="venue_address" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Full address <span className="text-red-400">*</span>
            </label>
            <input
              id="venue_address"
              type="text"
              value={form.venue_address}
              onChange={(e) => update('venue_address', e.target.value)}
              placeholder="14 Nimmanhaemin Rd Lane 9, Suthep, Chiang Mai 50200"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
            <p className="text-xs text-gray-500 mt-1">Used to place a pin on the Explore map.</p>
          </div>
        </div>
      )}

      {/* Contact */}
      <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-green-300 font-semibold">
          <Mail className="w-5 h-5" />
          <span>Host contact (at least one required)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact_email" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Contact email
            </label>
            <input
              id="contact_email"
              type="email"
              value={form.contact_email}
              onChange={(e) => update('contact_email', e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
            />
          </div>
          <div>
            <label htmlFor="contact_phone" className="block text-sm font-sans font-medium text-gray-300 mb-2">
              Contact phone / WhatsApp
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="contact_phone"
                type="tel"
                value={form.contact_phone}
                onChange={(e) => update('contact_phone', e.target.value)}
                placeholder="+66 81 234 5678"
                className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Cover image */}
      <div>
        <label className="block text-sm font-sans font-medium text-gray-300 mb-2">
          Cover image <span className="text-red-400">*</span>
        </label>
        {coverPreview ? (
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverPreview}
              alt="Cover preview"
              className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-700"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg"
              aria-label="Remove cover image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-6 bg-gray-900 border-2 border-dashed border-gray-700 hover:border-green-500 rounded-lg text-gray-300 hover:text-white transition-colors"
            >
              <Upload className="w-5 h-5" />
              <span>Upload from device</span>
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-6 bg-gray-900 border-2 border-dashed border-gray-700 hover:border-green-500 rounded-lg text-gray-300 hover:text-white transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span>Take photo</span>
            </button>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageSelect}
          className="hidden"
        />
        <p className="text-xs text-gray-500 mt-2">
          Auto-compressed to 800KB for fast loading. WebP format on supported browsers.
        </p>
      </div>

      {/* Submit */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-4 border-t border-gray-800">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-gray-300 font-sans rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 disabled:opacity-60 text-white font-sans font-medium rounded-lg shadow-lg shadow-green-500/30 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{isEditMode ? 'Saving changes...' : 'Creating event...'}</span>
            </>
          ) : (
            <>
              <Calendar className="w-5 h-5" />
              <span>{isEditMode ? 'Save Changes' : 'Create Event'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
