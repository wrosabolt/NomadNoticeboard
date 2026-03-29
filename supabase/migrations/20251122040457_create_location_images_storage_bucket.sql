/*
  # Create location-images storage bucket
  
  1. Storage
    - Create a new public storage bucket for location images
    - Enable public access for reading
    - Allow authenticated users to upload their own images
    
  2. Security
    - Public read access for all location images
    - Only authenticated users can upload
    - Users can only upload to their own folder
    - Users can delete their own images
*/

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('location-images', 'location-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public to view location images
CREATE POLICY "Anyone can view location images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'location-images');

-- Allow authenticated users to upload location images to their own folder
CREATE POLICY "Authenticated users can upload location images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'location-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow users to update their own location images
CREATE POLICY "Users can update own location images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'location-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'location-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow users to delete their own location images
CREATE POLICY "Users can delete own location images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'location-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );