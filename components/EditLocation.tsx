'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Camera, MapPin, AlertCircle, Loader2, Mail, Globe, Phone, Upload, Trash2, Hotel, Building2, Briefcase, Mountain, Users, Wrench, MoreHorizontal, Wine, BookOpen, Coffee, Church, ShoppingBasket, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useCategories } from '../hooks/useCategories';
import { NoticeWithDetails } from '../types/database.types';
import { compressImage } from '../utils/imageCompression';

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

interface EditLocationProps {
  location: NoticeWithDetails;
  onClose: () => void;
  onSuccess: () => void;
}

export default function EditLocation({ location, onClose, onSuccess }: EditLocationProps) {
  const { user } = useAuth();
  const { categories } = useCategories();
  const [formData, setFormData] = useState({
    name: location.title || location.name,
    description: location.description,
    categoryIds: location.category_id,
    address: location.address || '',
    contactInfo: location.contact_info || {
      email: '',
      phone: '',
      website: '',
    },
  });
  const [existingImages, setExistingImages] = useState<string[]>(location.images || []);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newImagePreviews, setNewImagePreviews] = useState<string[]>([]);
  const [rating, setRating] = useState<number>(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const totalImages = existingImages.length + newImages.length;

  useEffect(() => {
    fetchUserRating();
  }, []);

  async function fetchUserRating() {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('item_ratings')
        .select('rating')
        .eq('item_id', location.id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setRating(data.rating);
      }
    } catch (err) {
      console.error('Error fetching user rating:', err);
    }
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 5 - totalImages;
    const filesToAdd = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      setErrors([`You can only upload ${remainingSlots} more image(s). Maximum 5 images total.`]);
      setTimeout(() => setErrors([]), 3000);
    }

    const updatedNewImages = [...newImages, ...filesToAdd];
    setNewImages(updatedNewImages);

    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!user) return [];

    const uploadedUrls: string[] = [];

    for (const image of newImages) {
      try {
        const compressedImage = await compressImage(image);
        console.log(`Original size: ${(image.size / 1024 / 1024).toFixed(2)}MB, Compressed size: ${(compressedImage.size / 1024 / 1024).toFixed(2)}MB`);

        const fileExt = 'jpg';
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data, error } = await supabase.storage
          .from('location-images')
          .upload(fileName, compressedImage, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          console.error('Error uploading image:', error);
          throw new Error(`Failed to upload image: ${error.message}`);
        }

        const { data: { publicUrl } } = supabase.storage
          .from('location-images')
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
        const loc = data.results[0].geometry.location;
        return {
          lat: loc.lat,
          lng: loc.lng,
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

    if (!formData.name) validationErrors.push('Location name is required');
    if (!formData.description) validationErrors.push('Description is required');
    if (formData.categoryIds.length === 0) validationErrors.push('At least one category is required');
    if (!formData.address) validationErrors.push('Address is required');
    if (totalImages === 0) validationErrors.push('At least one image is required');

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      console.log('Starting update process...');
      console.log('Existing images:', existingImages);
      console.log('New images to upload:', newImages.length);

      const newImageUrls = await uploadImages();
      console.log('Uploaded new images:', newImageUrls);

      const allImageUrls = [...existingImages, ...newImageUrls];
      console.log('All image URLs to save:', allImageUrls);

      let coordinates = { lat: location.latitude, lng: location.longitude };

      if (formData.address !== location.address) {
        const newCoordinates = await geocodeAddress(formData.address);
        if (!newCoordinates) {
          setErrors(['Could not find location coordinates for the provided address. Please check the address and try again.']);
          setLoading(false);
          return;
        }
        coordinates = newCoordinates;
      }

      const updateData = {
        name: formData.name,
        description: formData.description,
        category_id: formData.categoryIds,
        address: formData.address,
        latitude: coordinates.lat,
        longitude: coordinates.lng,
        images: allImageUrls,
        contact_info: formData.contactInfo,
      };

      console.log('Update data:', updateData);

      const { data, error } = await supabase
        .from('locations')
        .update(updateData)
        .eq('id', location.id)
        .select();

      console.log('Update result:', { data, error });

      if (error) {
        if (error.code === '23505') {
          throw new Error('A location with this address already exists');
        }
        throw error;
      }

      if (rating > 0) {
        const { error: ratingError } = await supabase
          .from('item_ratings')
          .upsert({
            item_id: location.id,
            item_type: 'location',
            user_id: user!.id,
            rating,
          }, {
            onConflict: 'item_id,user_id',
          });

        if (ratingError) {
          console.error('Error saving rating:', ratingError);
        }
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating location:', error);
      setErrors([error instanceof Error ? error.message : 'Failed to update location. Please try again.']);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-gradient-to-br from-gray-900/90 via-purple-900/20 to-gray-900/90 border border-purple-500/30 rounded-xl backdrop-blur-sm shadow-2xl shadow-purple-500/10 w-full max-w-3xl">
          <div className="p-6 border-b border-purple-500/20 bg-gradient-to-r from-transparent via-purple-500/5 to-transparent flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Edit Location
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-gray-800 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {errors.length > 0 && (
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    {errors.map((error, index) => (
                      <p key={index} className="text-red-400 text-sm font-sans">
                        {error}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 font-sans">
                Location Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent font-sans"
                placeholder="e.g., Cozy Cafe Downtown"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 font-sans">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent resize-none font-sans"
                placeholder="Describe this location..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3 font-sans">
                Categories * (Select all that apply)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {categories.map((category) => {
                  const Icon = iconMap[category.icon];
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => toggleCategory(category.id)}
                      className={`flex items-center gap-2 px-4 py-3 rounded-lg border-2 transition-all font-sans ${
                        formData.categoryIds.includes(category.id)
                          ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                          : 'bg-black/30 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {Icon && <Icon className="w-5 h-5" />}
                      <span className="text-sm font-medium">{category.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 font-sans">
                Address *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent font-sans"
                  placeholder="123 Main St, City, Country"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 font-sans">
                Your Rating (Optional)
              </label>
              <div className="flex items-center gap-2 mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition-all"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-600 hover:text-yellow-400'
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="text-gray-300 ml-2">Your rating: {rating} stars</span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3 font-sans">
                Photos * (1-5 photos, currently {totalImages})
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
                {existingImages.map((url, index) => (
                  <div key={`existing-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-800 group">
                    <img
                      src={url}
                      alt={`Existing ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={totalImages <= 1}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {newImagePreviews.map((preview, index) => (
                  <div key={`new-${index}`} className="relative aspect-square rounded-lg overflow-hidden bg-gray-800 group">
                    <img
                      src={preview}
                      alt={`New ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeNewImage(index)}
                      className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}

                {totalImages < 5 && (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-gray-700 rounded-lg hover:border-purple-500 transition-colors bg-black/30 flex flex-col items-center justify-center gap-2"
                    >
                      <Upload className="w-8 h-8 text-gray-500" />
                      <span className="text-sm text-gray-500 font-sans">Upload</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-gray-700 rounded-lg hover:border-purple-500 transition-colors bg-black/30 flex flex-col items-center justify-center gap-2"
                    >
                      <Camera className="w-8 h-8 text-gray-500" />
                      <span className="text-sm text-gray-500 font-sans">Camera</span>
                    </button>
                  </>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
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
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white font-sans">Contact Information (Optional)</h3>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="email"
                  value={formData.contactInfo.email || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      contactInfo: { ...formData.contactInfo, email: e.target.value },
                    })
                  }
                  className="w-full pl-11 pr-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent font-sans"
                  placeholder="contact@example.com"
                />
              </div>

              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="tel"
                  value={formData.contactInfo.phone || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      contactInfo: { ...formData.contactInfo, phone: e.target.value },
                    })
                  }
                  className="w-full pl-11 pr-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent font-sans"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div className="relative">
                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="url"
                  value={formData.contactInfo.website || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      contactInfo: { ...formData.contactInfo, website: e.target.value },
                    })
                  }
                  className="w-full pl-11 pr-4 py-3 bg-black/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent font-sans"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-lg transition-colors font-sans"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all shadow-lg shadow-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-sans"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Location'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
