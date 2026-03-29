'use client';

import { useState, useRef } from 'react';
import { X, Camera, MapPin, AlertCircle, Loader2, Mail, Globe, Phone, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useCategories } from '../hooks/useCategories';
import { compressImage } from '../utils/imageCompression';

interface AddNoticeProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddNotice({ onClose, onSuccess }: AddNoticeProps) {
  const { user } = useAuth();
  const { categories } = useCategories();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    categoryIds: [] as string[],
    locationName: '',
    address: '',
    contactInfo: {
      email: '',
      phone: '',
      website: '',
    },
  });
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 5 - images.length;
    const filesToAdd = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      setErrors([`You can only upload ${remainingSlots} more image(s). Maximum 5 images total.`]);
      setTimeout(() => setErrors([]), 3000);
    }

    const newImages = [...images, ...filesToAdd];
    setImages(newImages);

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };


  const uploadImages = async (): Promise<string[]> => {
    if (!user) return [];

    const uploadedUrls: string[] = [];

    for (const image of images) {
      try {
        const compressedImage = await compressImage(image);
        console.log(`Original size: ${(image.size / 1024 / 1024).toFixed(2)}MB, Compressed size: ${(compressedImage.size / 1024 / 1024).toFixed(2)}MB`);

        const fileExt = 'jpg';
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data, error } = await supabase.storage
          .from('notice-images')
          .upload(fileName, compressedImage, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          console.error('Error uploading image:', error);
          throw new Error(`Failed to upload image: ${error.message}`);
        }

        const { data: { publicUrl } } = supabase.storage
          .from('notice-images')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      } catch (error) {
        console.error('Error processing image:', error);
        throw error;
      }
    }

    return uploadedUrls;
  };

  const geocodeAddress = async (address: string): Promise<{ lat: number; lng: number } | null> => {
    try {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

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

      if (data.status === 'ZERO_RESULTS') {
        console.warn('No results found for address:', address);
      } else if (data.status !== 'OK') {
        console.error('Geocoding API error:', data.status, data.error_message);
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

    if (!formData.title) validationErrors.push('Location name is required');
    if (!formData.description) validationErrors.push('Description is required');
    if (formData.categoryIds.length === 0) validationErrors.push('At least one category is required');
    if (!formData.address) validationErrors.push('Address is required');
    if (images.length === 0) validationErrors.push('At least one image is required');

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const imageUrls = await uploadImages();

      const coordinates = await geocodeAddress(formData.address);

      if (!coordinates) {
        setErrors(['Could not find location coordinates for the provided address. Please check the address and try again.']);
        setLoading(false);
        return;
      }

      const { error } = await supabase.from('notices').insert({
        title: formData.title,
        description: formData.description,
        category_id: formData.categoryIds,
        author_id: user!.id,
        location_name: formData.title,
        address: formData.address,
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        images: imageUrls,
        contact_info: formData.contactInfo,
        is_active: true,
      });

      if (error) {
        if (error.code === '23505') {
          throw new Error('A location with this address already exists');
        }
        throw error;
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error creating notice:', error);
      setErrors(['Failed to create notice. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-900/90 via-purple-900/20 to-gray-900/90 border border-purple-500/30 rounded-xl backdrop-blur-sm shadow-2xl shadow-purple-500/10">
      <div className="p-6 border-b border-purple-500/20 bg-gradient-to-r from-transparent via-purple-500/5 to-transparent">
        <h2 className="text-2xl font-heading font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">Location Details</h2>
        <p className="text-gray-400 font-sans text-sm mt-1">Fill in the information about this location</p>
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
              Location Name *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 bg-black border border-purple-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
              placeholder="E.g., Hubud Coworking, Cafe Del Mar, Selina Hostel"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-4 py-3 bg-black border border-purple-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all resize-none"
              placeholder="What makes this place great? Fast WiFi? Good coffee? Great atmosphere?"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Categories * (Select all that apply)
            </label>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((category) => {
                const isSelected = formData.categoryIds.includes(category.id);
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setFormData({
                          ...formData,
                          categoryIds: formData.categoryIds.filter((id) => id !== category.id),
                        });
                      } else {
                        setFormData({
                          ...formData,
                          categoryIds: [...formData.categoryIds, category.id],
                        });
                      }
                    }}
                    className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? 'bg-gradient-to-r from-pink-600 to-purple-600 border-pink-500 text-white shadow-lg shadow-pink-500/30'
                        : 'bg-black border-purple-500/20 text-gray-300 hover:border-pink-500/50'
                    }`}
                  >
                    <span className="text-sm font-medium">{category.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Address *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-black border border-purple-500/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
                placeholder="e.g., Jl. Monkey Forest, Ubud, Bali, Indonesia"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Contact (Optional)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  value={formData.contactInfo.phone}
                  onChange={(e) => setFormData({
                    ...formData,
                    contactInfo: { ...formData.contactInfo, phone: e.target.value }
                  })}
                  className="w-full pl-10 pr-3 py-3 bg-black border border-purple-500/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
                  placeholder="Phone"
                />
              </div>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  value={formData.contactInfo.email}
                  onChange={(e) => setFormData({
                    ...formData,
                    contactInfo: { ...formData.contactInfo, email: e.target.value }
                  })}
                  className="w-full pl-10 pr-3 py-3 bg-black border border-purple-500/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
                  placeholder="Email"
                />
              </div>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="url"
                  value={formData.contactInfo.website}
                  onChange={(e) => setFormData({
                    ...formData,
                    contactInfo: { ...formData.contactInfo, website: e.target.value }
                  })}
                  className="w-full pl-10 pr-3 py-3 bg-black border border-purple-500/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all"
                  placeholder="Website"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Photos (Up to 5) *
            </label>
            <div className="grid grid-cols-5 gap-3 mb-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative aspect-square">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mb-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={images.length >= 5}
                className="flex-1 md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-lg transition-all text-sm font-medium shadow-lg shadow-pink-500/30"
              >
                <Camera className="w-4 h-4" />
                Take Photo
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= 5}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
              >
                <Upload className="w-4 h-4" />
                Upload Photo
              </button>
            </div>

            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageSelect}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
            <p className="text-xs text-gray-500">
              {5 - images.length} slot(s) remaining
            </p>
          </div>

          <div className="flex space-x-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-6 py-3 border border-purple-500/30 text-white rounded-lg hover:bg-purple-900/20 hover:border-purple-500/50 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white rounded-lg transition-all disabled:opacity-50 flex items-center justify-center shadow-lg shadow-pink-500/30"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Adding Location...
                </>
              ) : (
                'Add Location'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
