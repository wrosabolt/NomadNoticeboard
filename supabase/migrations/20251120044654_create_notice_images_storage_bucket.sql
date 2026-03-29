/*
  # Create notice-images storage bucket

  1. New Storage Bucket
    - `notice-images` bucket for storing location/notice images
    - Public bucket for easy image access
    
  2. Security
    - Authenticated users can upload to their own folder
    - Everyone can view images (public bucket)
    - Users can delete their own images
*/

-- Create the notice-images bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'notice-images',
  'notice-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "Users can upload notice images to their folder" ON storage.objects;
  DROP POLICY IF EXISTS "Anyone can view notice images" ON storage.objects;
  DROP POLICY IF EXISTS "Users can delete their own notice images" ON storage.objects;
  DROP POLICY IF EXISTS "Users can update their own notice images" ON storage.objects;
END $$;

-- Policy: Allow authenticated users to upload images to their own folder
CREATE POLICY "Users can upload notice images to their folder"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'notice-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow anyone to view images (public bucket)
CREATE POLICY "Anyone can view notice images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'notice-images');

-- Policy: Allow users to delete their own images
CREATE POLICY "Users can delete their own notice images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'notice-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Allow users to update their own images
CREATE POLICY "Users can update their own notice images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'notice-images' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
