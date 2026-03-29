'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, User, MapPin, Mail, Phone, MessageSquare, Loader2, Trash2, Edit, X } from 'lucide-react';
import Header from './Header';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { NoticeBoardItem } from '../hooks/useNoticeBoard';
import EditNoticeBoardItem from './EditNoticeBoardItem';

interface NoticeBoardDetailClientProps {
  noticeId: string;
}

export default function NoticeBoardDetailClient({ noticeId }: NoticeBoardDetailClientProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [notice, setNotice] = useState<NoticeBoardItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);

  useEffect(() => {
    fetchNoticeDetails();
  }, [noticeId, user]);

  async function fetchNoticeDetails() {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('notice_board')
        .select(`
          *,
          profiles(*)
        `)
        .eq('id', noticeId)
        .eq('is_active', true)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        setError('Notice not found');
        return;
      }

      setNotice(data as NoticeBoardItem);
      setIsOwner(user?.id === data.author_id);

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .single();

        setIsAdmin(profile?.is_admin || false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching notice:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this notice? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleting(true);

      const { error } = await supabase
        .from('notice_board')
        .update({ is_active: false })
        .eq('id', noticeId);

      if (error) throw error;

      router.push('/notice-board');
    } catch (err) {
      console.error('Error deleting notice:', err);
      alert('Failed to delete notice. Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-yellow-400 animate-spin mx-auto mb-4" />
            <p className="text-gray-300">Loading notice...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !notice) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-red-900/20 border border-red-800/50 rounded-xl p-8 text-center">
            <p className="text-red-400 mb-4">{error || 'Notice not found'}</p>
            <button
              onClick={() => router.push('/notice-board')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Notice Board
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canDelete = isOwner || isAdmin;

  return (
    <div className="min-h-screen">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <button
          onClick={() => router.push('/notice-board')}
          className="inline-flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Notice Board
        </button>

        <div className="bg-gradient-to-br from-yellow-300 via-yellow-200 to-yellow-300 border-t-8 border-yellow-400 rounded-lg overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-8 bg-yellow-100/60 rounded-sm shadow-md" />

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                {notice.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-gray-700 mb-6">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-600" />
                  <span className="font-medium">{notice.city}, {notice.country}</span>
                </div>

                <div className="flex items-center gap-2">
                  {notice.profiles.avatar_url ? (
                    <img
                      src={notice.profiles.avatar_url}
                      alt={notice.profiles.username}
                      className="w-5 h-5 rounded-full border-2 border-gray-600"
                    />
                  ) : (
                    <User className="w-4 h-4 text-gray-600" />
                  )}
                  <span>{notice.profiles.username || 'Anonymous'}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-600" />
                  <span>{formatDate(notice.created_at)}</span>
                </div>
              </div>
            </div>

            {notice.image_urls && notice.image_urls.length > 0 && (
              <div className="border-t-2 border-yellow-400/30 pt-6">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Photos</h2>
                <div className="flex flex-wrap gap-2">
                  {notice.image_urls.map((url, index) => (
                    <button
                      key={index}
                      onClick={() => setEnlargedImage(url)}
                      className="relative overflow-hidden rounded border-2 border-yellow-400/30 hover:border-yellow-500 transition-all cursor-pointer group"
                      style={{ width: '120px', height: '90px' }}
                    >
                      <img
                        src={url}
                        alt={`${notice.title} - Photo ${index + 1}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium">
                          Click to enlarge
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t-2 border-yellow-400/30 pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3">Details</h2>
              <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                {notice.notice_details}
              </p>
            </div>

            {notice.contact_details && Object.keys(notice.contact_details).length > 0 && (
              <div className="border-t-2 border-yellow-400/30 pt-6">
                <h2 className="text-xl font-bold text-gray-900 mb-3">Contact Information</h2>
                <div className="space-y-3">
                  {notice.contact_details.email && (
                    <div className="flex items-center gap-3 text-gray-800">
                      <Mail className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      <a
                        href={`mailto:${notice.contact_details.email}`}
                        className="hover:text-gray-600 transition-colors font-medium underline"
                      >
                        {notice.contact_details.email}
                      </a>
                    </div>
                  )}
                  {notice.contact_details.phone && (
                    <div className="flex items-center gap-3 text-gray-800">
                      <Phone className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      <a
                        href={`tel:${notice.contact_details.phone}`}
                        className="hover:text-gray-600 transition-colors font-medium underline"
                      >
                        {notice.contact_details.phone}
                      </a>
                    </div>
                  )}
                  {notice.contact_details.line_id && (
                    <div className="flex items-center gap-3 text-gray-800">
                      <MessageSquare className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      <span className="font-medium">Line ID: {notice.contact_details.line_id}</span>
                    </div>
                  )}
                  {notice.contact_details.whatsapp && (
                    <div className="flex items-center gap-3 text-gray-800">
                      <MessageSquare className="w-5 h-5 text-gray-600 flex-shrink-0" />
                      <a
                        href={`https://wa.me/${notice.contact_details.whatsapp.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-gray-600 transition-colors font-medium underline"
                      >
                        WhatsApp: {notice.contact_details.whatsapp}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {isOwner && (
              <div className="border-t-2 border-yellow-400/30 pt-6 flex gap-3">
                <button
                  onClick={() => setShowEditModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-all shadow-lg"
                >
                  <Edit className="w-5 h-5" />
                  Edit Notice
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-5 h-5" />
                      Delete
                    </>
                  )}
                </button>
              </div>
            )}

            {!isOwner && canDelete && (
              <div className="border-t-2 border-yellow-400/30 pt-6">
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-5 h-5" />
                      Delete Notice
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {showEditModal && notice && (
        <EditNoticeBoardItem
          notice={notice}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            fetchNoticeDetails();
          }}
        />
      )}

      {enlargedImage && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEnlargedImage(null)}
        >
          <button
            onClick={() => setEnlargedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors p-2"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={enlargedImage}
            alt="Enlarged view"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
