'use client';

import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { compressImage } from '../../utils/imageCompression';

interface LocationImage {
  id: string;
  name: string;
  images: string[];
}

export default function ImageCompressor() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [locations, setLocations] = useState<LocationImage[]>([]);
  const [error, setError] = useState<string>('');

  const loadLocationsWithLargeImages = async () => {
    setError('');
    setProgress('Loading locations with images...');

    const { data, error: fetchError } = await supabase
      .from('locations')
      .select('id, name, images')
      .not('images', 'is', null);

    if (fetchError) {
      setError(`Error loading locations: ${fetchError.message}`);
      setProgress('');
      return;
    }

    const locationsNeedingCompression = (data || []).filter(
      (loc: LocationImage) =>
        loc.images &&
        loc.images.length > 0 &&
        loc.images.some(url => url.includes('/notice-images/'))
    );

    setLocations(locationsNeedingCompression);
    setProgress(`Found ${locationsNeedingCompression.length} locations with images in wrong bucket (need migration)`);
  };

  const compressLocationImages = async (location: LocationImage) => {
    setProgress(`Processing ${location.name}...`);
    const newImageUrls: string[] = [];

    for (let i = 0; i < location.images.length; i++) {
      const imageUrl = location.images[i];
      setProgress(`Processing ${location.name} - Image ${i + 1}/${location.images.length}...`);

      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const originalSize = (blob.size / 1024 / 1024).toFixed(2);

        setProgress(`${location.name} - Image ${i + 1}: ${originalSize}MB - Compressing...`);

        const file = new File([blob], `image-${i}.jpg`, { type: blob.type });
        const compressedFile = await compressImage(file, 0.8);
        const compressedSize = (compressedFile.size / 1024 / 1024).toFixed(2);

        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${compressedFile.name.match(/\.\w+$/)?.[0] || '.jpg'}`;
        const userId = (await supabase.auth.getUser()).data.user?.id;

        if (!userId) {
          throw new Error('User not authenticated');
        }

        const filePath = `${userId}/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('location-images')
          .upload(filePath, compressedFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw uploadError;
        }

        const { data: urlData } = supabase.storage
          .from('location-images')
          .getPublicUrl(filePath);

        newImageUrls.push(urlData.publicUrl);

        setProgress(
          `${location.name} - Image ${i + 1}: ${originalSize}MB → ${compressedSize}MB ✓`
        );
      } catch (err) {
        console.error(`Error processing image ${i + 1}:`, err);
        setError(`Error processing image ${i + 1}: ${err}`);
        newImageUrls.push(imageUrl);
      }
    }

    const { error: updateError } = await supabase
      .from('locations')
      .update({ images: newImageUrls })
      .eq('id', location.id);

    if (updateError) {
      setError(`Error updating location: ${updateError.message}`);
    } else {
      setProgress(`${location.name} - All images compressed and updated ✓`);
    }
  };

  const processAllImages = async () => {
    setIsProcessing(true);
    setError('');

    for (const location of locations) {
      await compressLocationImages(location);
    }

    setIsProcessing(false);
    setProgress('All images processed successfully!');
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-blue-900/30 rounded-xl p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Image Migration Tool</h2>
      <p className="text-gray-400 mb-6">
        Migrate location images from notice-images bucket to location-images bucket with compression
      </p>
      <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
        <p className="text-yellow-300 text-sm">
          <strong>Note:</strong> This tool finds locations using the wrong storage bucket (notice-images)
          and migrates them to the correct bucket (location-images) with automatic compression.
        </p>
      </div>

      <div className="space-y-4">
        <button
          onClick={loadLocationsWithLargeImages}
          disabled={isProcessing}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Load Locations
        </button>

        {locations.length > 0 && (
          <div className="space-y-2">
            <p className="text-white">
              Found {locations.length} location(s) needing migration:
            </p>
            <ul className="text-gray-300 text-sm list-disc list-inside mb-3">
              {locations.map(loc => (
                <li key={loc.id}>{loc.name} ({loc.images.length} images)</li>
              ))}
            </ul>
            <button
              onClick={processAllImages}
              disabled={isProcessing}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isProcessing ? 'Processing...' : 'Migrate & Compress All Images'}
            </button>
          </div>
        )}

        {progress && (
          <div className="p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
            <p className="text-blue-300 font-mono text-sm">{progress}</p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
            <p className="text-red-300">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
