'use client';

import { useState, useEffect } from 'react';
import { X, AlertCircle, Loader2, Mail, Phone, MessageSquare, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { compressImage } from '../utils/imageCompression';
import { NoticeBoardItem } from '../hooks/useNoticeBoard';

interface EditNoticeBoardItemProps {
  notice: NoticeBoardItem;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditNoticeBoardItem({ notice, onClose, onSuccess }: EditNoticeBoardItemProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: notice.title,
    noticeDetails: notice.notice_details,
    city: notice.city,
    country: notice.country,
    contactEmail: notice.contact_details?.email || '',
    contactPhone: notice.contact_details?.phone || '',
    contactLineId: notice.contact_details?.line_id || '',
    contactWhatsapp: notice.contact_details?.whatsapp || '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>(notice.image_urls || []);
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const totalImages = existingImageUrls.length + images.length + files.length;
    if (totalImages > 3) {
      setErrors(['You can have a maximum of 3 images total']);
      return;
    }

    setUploadingImages(true);
    setErrors([]);

    try {
      const compressedFiles: File[] = [];
      const previewUrls: string[] = [];

      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          setErrors(['Please select only image files']);
          continue;
        }

        const compressed = await compressImage(file, 0.8);
        compressedFiles.push(compressed);
        previewUrls.push(URL.createObjectURL(compressed));
      }

      setImages([...images, ...compressedFiles]);
      setImagePreviewUrls([...imagePreviewUrls, ...previewUrls]);
    } catch (error) {
      console.error('Error processing images:', error);
      setErrors(['Failed to process images. Please try again.']);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveNewImage = (index: number) => {
    URL.revokeObjectURL(imagePreviewUrls[index]);
    setImages(images.filter((_, i) => i !== index));
    setImagePreviewUrls(imagePreviewUrls.filter((_, i) => i !== index));
  };

  const handleRemoveExistingImage = async (index: number) => {
    const imageUrl = existingImageUrls[index];
    setExistingImageUrls(existingImageUrls.filter((_, i) => i !== index));

    try {
      const urlPath = new URL(imageUrl).pathname;
      const filePath = urlPath.split('/notice-board-images/')[1];

      if (filePath) {
        await supabase.storage
          .from('notice-board-images')
          .remove([filePath]);
      }
    } catch (error) {
      console.error('Error removing image from storage:', error);
    }
  };

  const uploadNewImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (let i = 0; i < images.length; i++) {
      const file = images[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user!.id}/${notice.id}/${Date.now()}-${i}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('notice-board-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('notice-board-images')
        .getPublicUrl(fileName);

      uploadedUrls.push(publicUrl);
    }

    return uploadedUrls;
  };

  const geocodeLocation = async (city: string, country: string): Promise<{ lat: number; lng: number } | null> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      const address = `${city}, ${country}`;

      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
      );
      const data = await response.json();

      if (data.status === 'OK' && data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
        };
      }

      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    const validationErrors: string[] = [];

    if (!formData.title.trim()) validationErrors.push('Title is required');
    if (!formData.noticeDetails.trim()) validationErrors.push('Notice details are required');
    if (!formData.city.trim()) validationErrors.push('City is required');
    if (!formData.country.trim()) validationErrors.push('Country is required');

    const hasContactInfo = formData.contactEmail || formData.contactPhone || formData.contactLineId || formData.contactWhatsapp;
    if (!hasContactInfo) {
      validationErrors.push('At least one contact method is required');
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const coordinates = await geocodeLocation(formData.city, formData.country);

      const contactDetails: Record<string, string> = {};
      if (formData.contactEmail) contactDetails.email = formData.contactEmail;
      if (formData.contactPhone) contactDetails.phone = formData.contactPhone;
      if (formData.contactLineId) contactDetails.line_id = formData.contactLineId;
      if (formData.contactWhatsapp) contactDetails.whatsapp = formData.contactWhatsapp;

      let newImageUrls: string[] = [];
      if (images.length > 0) {
        newImageUrls = await uploadNewImages();
      }

      const allImageUrls = [...existingImageUrls, ...newImageUrls];

      const { error } = await supabase
        .from('notice_board')
        .update({
          title: formData.title.trim(),
          notice_details: formData.noticeDetails.trim(),
          city: formData.city.trim(),
          country: formData.country.trim(),
          contact_details: contactDetails,
          latitude: coordinates?.lat || null,
          longitude: coordinates?.lng || null,
          image_urls: allImageUrls,
        })
        .eq('id', notice.id);

      if (error) throw error;

      imagePreviewUrls.forEach(url => URL.revokeObjectURL(url));

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating notice:', error);
      setErrors(['Failed to update notice. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-yellow-500/30 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-gradient-to-r from-yellow-900/40 via-yellow-800/40 to-yellow-900/40 border-b border-yellow-500/30 p-6 flex items-center justify-between backdrop-blur-sm z-10">
          <div>
            <h2 className="text-2xl font-bold text-yellow-400">Edit Notice</h2>
            <p className="text-gray-400 text-sm mt-1">Update your notice details</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          {errors.length > 0 && (
            <div className="bg-red-900/20 border border-red-900 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  {errors.map((error, index) => (
                    <p key={index} className="text-red-400 text-sm">{error}</p>
                  ))}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                placeholder="e.g., Lost Camera, Gimbal for Sale, Wallet Found"
                maxLength={100}
              />
              <p className="text-xs text-gray-500 mt-1">{formData.title.length}/100 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Notice Details *
              </label>
              <textarea
                value={formData.noticeDetails}
                onChange={(e) => setFormData({ ...formData, noticeDetails: e.target.value })}
                rows={6}
                className="w-full px-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all resize-none"
                placeholder="Provide full details about your notice..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  City *
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                  placeholder="e.g., Chiang Mai"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                  placeholder="e.g., Thailand"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Photos (Optional, max 3)
              </label>
              <div className="space-y-3">
                {(existingImageUrls.length > 0 || imagePreviewUrls.length > 0) && (
                  <div className="grid grid-cols-3 gap-3">
                    {existingImageUrls.map((url, index) => (
                      <div key={`existing-${index}`} className="relative group">
                        <img
                          src={url}
                          alt={`Existing ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-yellow-500/20"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveExistingImage(index)}
                          className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {imagePreviewUrls.map((url, index) => (
                      <div key={`new-${index}`} className="relative group">
                        <img
                          src={url}
                          alt={`New ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg border border-yellow-500/20"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveNewImage(index)}
                          className="absolute top-1 right-1 p-1 bg-red-600 hover:bg-red-700 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {(existingImageUrls.length + images.length) < 3 && (
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-yellow-500/30 hover:border-yellow-500/50 rounded-lg cursor-pointer transition-all bg-black/30 hover:bg-black/40">
                    <Camera className="w-5 h-5 text-yellow-400" />
                    <span className="text-gray-300">
                      {uploadingImages ? 'Processing...' : 'Add Photos'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageSelect}
                      disabled={uploadingImages || (existingImageUrls.length + images.length) >= 3}
                      className="hidden"
                    />
                  </label>
                )}
                <p className="text-xs text-gray-500">
                  {existingImageUrls.length + images.length}/3 photos. Images will be automatically compressed.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Contact Information * (At least one required)
              </label>
              <div className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                    placeholder="Email"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                    placeholder="Phone"
                  />
                </div>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.contactLineId}
                    onChange={(e) => setFormData({ ...formData, contactLineId: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                    placeholder="Line ID"
                  />
                </div>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.contactWhatsapp}
                    onChange={(e) => setFormData({ ...formData, contactWhatsapp: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-black border border-yellow-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
                    placeholder="WhatsApp"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-6 py-3 border border-yellow-500/30 text-white rounded-lg hover:bg-yellow-900/20 hover:border-yellow-500/50 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-700 hover:to-yellow-600 text-white rounded-lg transition-all disabled:opacity-50 flex items-center justify-center shadow-lg shadow-yellow-500/30 font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Notice'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
