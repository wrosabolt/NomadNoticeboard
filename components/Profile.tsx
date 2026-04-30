'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Camera, Upload, MapPin, Calendar, Mail, User as UserIcon, Edit, Trash2, Loader2, Hotel, Building2, Briefcase, Mountain, Users, Wrench, MoreHorizontal, Wine, BookOpen, Coffee, Church, ShoppingBasket, LayoutDashboard, MessageSquare, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { NoticeWithDetails, NomadEventWithDetails, EVENT_TYPE_LABELS } from '../types/database.types';
import { NoticeBoardItem } from '../hooks/useNoticeBoard';
import EditLocation from './EditLocation';
import EditNoticeBoardItem from './EditNoticeBoardItem';
import EditEvent from './EditEvent';
import { useRouter } from 'next/navigation';

const iconMap: Record<string, any> = {
  Hotel,
  Building2,
  Briefcase,
  Mountain,
  Users,
  Wrench,
  MoreHorizontal,
  Wine,
  BookOpen,
  Coffee,
  Church,
  ShoppingBasket,
};

interface ProfileProps {
  onClose: () => void;
}

export default function Profile({ onClose }: ProfileProps) {
  const { profile, refreshProfile } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    username: profile?.username || '',
    fullName: profile?.full_name || '',
    specialty: profile?.specialty || '',
    bio: profile?.bio || '',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [userNotices, setUserNotices] = useState<NoticeWithDetails[]>([]);
  const [userNoticeBoardItems, setUserNoticeBoardItems] = useState<NoticeBoardItem[]>([]);
  const [userEvents, setUserEvents] = useState<NomadEventWithDetails[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(true);
  const [selectedNotice, setSelectedNotice] = useState<NoticeWithDetails | null>(null);
  const [selectedNoticeBoardItem, setSelectedNoticeBoardItem] = useState<NoticeBoardItem | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<NomadEventWithDetails | null>(null);
  const [noticeToDelete, setNoticeToDelete] = useState<string | null>(null);
  const [noticeBoardToDelete, setNoticeBoardToDelete] = useState<string | null>(null);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'locations' | 'notice-board' | 'events'>('profile');

  useEffect(() => {
    refreshProfile();
  }, []);

  useEffect(() => {
    if (profile) {
      fetchUserNotices();
    }
  }, [profile]);

  const fetchUserNotices = async () => {
    if (!profile) return;

    setNoticesLoading(true);
    try {
      const { data: noticesData, error: noticesError } = await supabase
        .from('notices')
        .select(`
          *,
          profiles!notices_author_id_fkey(id, username, avatar_url)
        `)
        .eq('author_id', profile.id)
        .order('created_at', { ascending: false });

      if (noticesError) throw noticesError;

      const { data: locationsData, error: locationsError } = await supabase
        .from('locations')
        .select(`
          *,
          profiles!locations_author_id_fkey(id, username, avatar_url)
        `)
        .eq('author_id', profile.id)
        .order('created_at', { ascending: false });

      if (locationsError) throw locationsError;

      const { data: allCategories } = await supabase
        .from('categories')
        .select('*');

      const noticesWithDetails = await Promise.all(
        (noticesData || []).map(async (notice: any) => {
          const noticeCategories = (allCategories || []).filter((cat) =>
            notice.category_id.includes(cat.id)
          );

          return {
            ...notice,
            title: notice.title,
            categories: noticeCategories,
            average_rating: undefined,
            rating_count: 0,
          };
        })
      );

      const locationsWithDetails = await Promise.all(
        (locationsData || []).map(async (location: any) => {
          const locationCategories = (allCategories || []).filter((cat) =>
            location.category_id.includes(cat.id)
          );

          return {
            ...location,
            title: location.name,
            categories: locationCategories,
            average_rating: undefined,
            rating_count: 0,
          };
        })
      );

      const { data: noticeBoardData, error: noticeBoardError } = await supabase
        .from('notice_board')
        .select(`
          *,
          profiles(*)
        `)
        .eq('author_id', profile.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (noticeBoardError) throw noticeBoardError;

      // User's events: include past events too in this view so they can see
      // everything they've hosted; ordering newest-first by start time.
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select(`
          *,
          profiles:author_id (
            id,
            email,
            username,
            full_name,
            avatar_url
          )
        `)
        .eq('author_id', profile.id)
        .eq('is_active', true)
        .order('start_at', { ascending: false });

      if (eventsError) throw eventsError;

      const combined = [...noticesWithDetails, ...locationsWithDetails].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setUserNotices(combined);
      setUserNoticeBoardItems(noticeBoardData || []);
      setUserEvents((eventsData || []) as NomadEventWithDetails[]);
    } catch (error) {
      console.error('Error fetching user notices:', error);
    } finally {
      setNoticesLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', profile.id);

      if (updateError) throw updateError;

      await refreshProfile();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Failed to upload avatar');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: formData.username,
          full_name: formData.fullName,
          specialty: formData.specialty,
          bio: formData.bio,
        })
        .eq('id', profile.id);

      if (error) throw error;

      await refreshProfile();
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setFormData({
      username: profile?.username || '',
      fullName: profile?.full_name || '',
      specialty: profile?.specialty || '',
      bio: profile?.bio || '',
    });
    setIsEditing(false);
  };

  const handleDeleteNotice = async () => {
    if (!noticeToDelete) return;

    setDeleting(true);
    try {
      const itemToDelete = userNotices.find(n => n.id === noticeToDelete);
      if (!itemToDelete) return;

      const isLocation = 'name' in itemToDelete && !('title' in itemToDelete && itemToDelete.title !== itemToDelete.name);
      const tableName = isLocation ? 'locations' : 'notices';

      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', noticeToDelete);

      if (error) throw error;

      await fetchUserNotices();
      setNoticeToDelete(null);
    } catch (error) {
      console.error('Error deleting notice:', error);
      alert('Failed to delete location');
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSuccess = () => {
    setSelectedNotice(null);
    setSelectedNoticeBoardItem(null);
    setSelectedEvent(null);
    fetchUserNotices();
  };

  const handleDeleteNoticeBoardItem = async () => {
    if (!noticeBoardToDelete) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from('notice_board')
        .update({ is_active: false })
        .eq('id', noticeBoardToDelete);

      if (error) throw error;

      await fetchUserNotices();
      setNoticeBoardToDelete(null);
    } catch (error) {
      console.error('Error deleting notice board item:', error);
      alert('Failed to delete notice');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;

    setDeleting(true);
    try {
      const { error } = await supabase
        .from('events')
        .delete()
        .eq('id', eventToDelete);

      if (error) throw error;

      await fetchUserNotices();
      setEventToDelete(null);
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event');
    } finally {
      setDeleting(false);
    }
  };

  const formatEventWhen = (startIso: string, endIso: string | null) => {
    const start = new Date(startIso);
    const end = endIso ? new Date(endIso) : null;
    const dateOpts: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    };
    const timeOpts: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
    const startStr = `${start.toLocaleDateString(undefined, dateOpts)} ${start.toLocaleTimeString(undefined, timeOpts)}`;
    if (!end) return startStr;
    const sameDay = start.toDateString() === end.toDateString();
    if (sameDay) {
      return `${startStr} – ${end.toLocaleTimeString(undefined, timeOpts)}`;
    }
    return `${startStr} → ${end.toLocaleDateString(undefined, dateOpts)}`;
  };

  const getInitials = () => {
    if (profile?.username) {
      return profile.username.substring(0, 2).toUpperCase();
    }
    if (profile?.email) {
      return profile.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!profile) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
      <div
        className="bg-gray-900 border border-gray-800 rounded-t-3xl sm:rounded-xl w-full sm:max-w-2xl sm:max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-top duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gray-900 border-b border-gray-800 p-4 flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-white">Profile</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="relative mb-6">
            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center overflow-hidden border-4 border-gray-800 relative group">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.username || 'User'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-bold text-4xl">
                  {getInitials()}
                </span>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="text-white"
                >
                  {uploading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-8 h-8" />
                  )}
                </button>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Specialty
                </label>
                <input
                  type="text"
                  value={formData.specialty}
                  onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="e.g., Software Developer, Digital Marketer, Freelance Writer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 bg-black border border-gray-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  onClick={handleSave}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Save Changes
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-1">
                  {profile.username ? `@${profile.username}` : 'No username'}
                </h3>
                <p className="text-gray-400">{profile.full_name}</p>
                {profile.specialty && (
                  <p className="text-blue-400 text-sm mt-1">{profile.specialty}</p>
                )}
              </div>

              {profile.bio && (
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <p className="text-gray-300 text-center">{profile.bio}</p>
                </div>
              )}

              <div className="space-y-3 bg-gray-800/30 rounded-lg p-4">
                <div className="flex items-center space-x-3 text-gray-300">
                  <Mail className="w-5 h-5 text-gray-500" />
                  <span>{profile.email}</span>
                </div>

                <div className="flex items-center space-x-3 text-gray-300">
                  <Calendar className="w-5 h-5 text-gray-500" />
                  <span>Joined {formatDate(profile.created_at)}</span>
                </div>

                {profile.is_admin && (
                  <div className="flex items-center space-x-3">
                    <div className="px-3 py-1 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-full">
                      <span className="text-white text-sm font-semibold">Admin</span>
                    </div>
                  </div>
                )}
              </div>

              {profile.is_admin && (
                <button
                  onClick={() => {
                    onClose();
                    router.push('/admin/dashboard');
                  }}
                  className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-5 h-5" />
                  Admin Dashboard
                </button>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`py-3 px-2 rounded-lg transition-all font-sans font-semibold text-xs sm:text-sm ${
                    activeTab === 'profile'
                      ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Profile
                </button>
                <button
                  onClick={() => setActiveTab('locations')}
                  className={`py-3 px-2 rounded-lg transition-all font-sans font-semibold text-xs sm:text-sm ${
                    activeTab === 'locations'
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Locations ({userNotices.length})
                </button>
                <button
                  onClick={() => setActiveTab('events')}
                  className={`py-3 px-2 rounded-lg transition-all font-sans font-semibold text-xs sm:text-sm ${
                    activeTab === 'events'
                      ? 'bg-gradient-to-r from-green-600 to-teal-600 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Events ({userEvents.length})
                </button>
                <button
                  onClick={() => setActiveTab('notice-board')}
                  className={`py-3 px-2 rounded-lg transition-all font-sans font-semibold text-xs sm:text-sm ${
                    activeTab === 'notice-board'
                      ? 'bg-gradient-to-r from-yellow-600 to-yellow-500 text-white shadow-lg'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  Notices ({userNoticeBoardItems.length})
                </button>
              </div>

              {activeTab === 'profile' && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-gray-800 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  Edit Profile
                </button>
              )}
            </div>
          )}

          {!isEditing && activeTab === 'locations' && (
            <div className="mt-6 space-y-4">
              {noticesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                </div>
              ) : userNotices.length === 0 ? (
                <div className="text-center py-12">
                  <MapPin className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">You haven't added any locations yet</p>
                </div>
              ) : (
                userNotices.map((notice) => (
                  <div
                    key={notice.id}
                    className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex gap-4">
                      {notice.images && notice.images.length > 0 && (
                        <img
                          src={notice.images[0]}
                          alt={notice.title}
                          className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-semibold mb-1 truncate">{notice.title}</h4>
                        <p className="text-gray-400 text-sm mb-2 truncate">{notice.address}</p>
                        <div className="flex flex-wrap gap-2">
                          {notice.categories.map((cat) => {
                            const Icon = iconMap[cat.icon];
                            return (
                              <span
                                key={cat.id}
                                className="flex items-center gap-1 text-xs px-2 py-1 bg-purple-600/20 text-purple-300 rounded-full"
                              >
                                {Icon && <Icon className="w-3 h-3" />}
                                {cat.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          onClick={() => setSelectedNotice(notice)}
                          className="p-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setNoticeToDelete(notice.id)}
                          className="p-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {!isEditing && activeTab === 'events' && (
            <div className="mt-6 space-y-4">
              {noticesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
                </div>
              ) : userEvents.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">You haven&apos;t created any events yet</p>
                </div>
              ) : (
                userEvents.map((event) => {
                  const TypeIcon = event.type === 'online_meetup' ? Globe : event.type === 'in_person_meetup' ? Users : Calendar;
                  const typeColour =
                    event.type === 'online_meetup'
                      ? 'bg-cyan-900/30 border-cyan-500/40 text-cyan-300'
                      : event.type === 'in_person_meetup'
                      ? 'bg-purple-900/30 border-purple-500/40 text-purple-300'
                      : 'bg-green-900/30 border-green-500/40 text-green-300';
                  const isPast =
                    (event.end_at ? new Date(event.end_at).getTime() : new Date(event.start_at).getTime()) <
                    Date.now();
                  return (
                    <div
                      key={event.id}
                      className={`bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition-colors cursor-pointer ${
                        isPast ? 'opacity-70' : ''
                      }`}
                      onClick={() => router.push(`/events/${event.id}`)}
                    >
                      <div className="flex gap-4">
                        {event.images?.[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={event.images[0]}
                            alt={event.title}
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-sans ${typeColour}`}
                            >
                              <TypeIcon className="w-3 h-3" />
                              {EVENT_TYPE_LABELS[event.type]}
                            </span>
                            {isPast && (
                              <span className="text-xs px-2 py-0.5 bg-gray-700/60 text-gray-400 rounded-full">
                                Past
                              </span>
                            )}
                          </div>
                          <h4 className="text-white font-semibold mb-1 truncate">{event.title}</h4>
                          <div className="text-gray-400 text-xs flex items-center gap-1.5 mb-1">
                            <Calendar className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">{formatEventWhen(event.start_at, event.end_at)}</span>
                          </div>
                          <div className="text-gray-400 text-xs flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 flex-shrink-0" />
                            <span className="truncate">
                              {event.city}, {event.country}
                              {event.venue_name ? ` • ${event.venue_name}` : ''}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(event);
                            }}
                            className="p-2 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setEventToDelete(event.id);
                            }}
                            className="p-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {!isEditing && activeTab === 'notice-board' && (
            <div className="mt-6 space-y-4">
              {noticesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 text-yellow-400 animate-spin" />
                </div>
              ) : userNoticeBoardItems.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">You haven't posted any notices yet</p>
                </div>
              ) : (
                userNoticeBoardItems.map((notice) => (
                  <div
                    key={notice.id}
                    className="bg-gradient-to-br from-yellow-300/20 to-yellow-200/20 border border-yellow-500/30 rounded-lg p-4 hover:from-yellow-300/30 hover:to-yellow-200/30 transition-all cursor-pointer"
                    onClick={() => router.push(`/notice-board/${notice.id}`)}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-white font-semibold mb-1">{notice.title}</h4>
                        <p className="text-gray-300 text-sm mb-2 line-clamp-2">{notice.notice_details}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {notice.city}, {notice.country}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(notice.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNoticeBoardItem(notice);
                          }}
                          className="p-2 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setNoticeBoardToDelete(notice.id);
                          }}
                          className="p-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {selectedNotice && (
        <EditLocation
          location={selectedNotice}
          onClose={() => setSelectedNotice(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedNoticeBoardItem && (
        <EditNoticeBoardItem
          notice={selectedNoticeBoardItem}
          onClose={() => setSelectedNoticeBoardItem(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {selectedEvent && (
        <EditEvent
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleEditSuccess}
        />
      )}

      {noticeToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-3">Delete Location?</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this location? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setNoticeToDelete(null)}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteNotice}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {noticeBoardToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-3">Delete Notice?</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this notice? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setNoticeBoardToDelete(null)}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteNoticeBoardItem}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {eventToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-3">Delete Event?</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to delete this event? Anyone who was planning to attend will no longer
              see it. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setEventToDelete(null)}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteEvent}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
