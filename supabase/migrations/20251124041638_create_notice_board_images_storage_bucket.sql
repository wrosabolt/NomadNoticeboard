/*
  # Create Notice Board Images Storage Bucket

  ## Overview
  Creates a storage bucket for notice board images with proper security policies.
  Users can upload up to 3 images per notice.

  ## Security
    - Authenticated users can upload to their own notice folders
    - Anyone can view images (public read access)
    - Users can only delete their own images
    - Admins can delete any images
*/

-- Create the notice-board-images storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('notice-board-images', 'notice-board-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Allow authenticated users to upload images
DROP POLICY IF EXISTS "Users can upload notice board images" ON storage.objects;
CREATE POLICY "Users can upload notice board images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'notice-board-images' AND
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

-- Policy: Anyone can view images (public bucket)
DROP POLICY IF EXISTS "Anyone can view notice board images" ON storage.objects;
CREATE POLICY "Anyone can view notice board images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'notice-board-images');

-- Policy: Users can delete their own images, admins can delete any
DROP POLICY IF EXISTS "Users can delete own notice board images" ON storage.objects;
CREATE POLICY "Users can delete own notice board images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'notice-board-images' AND
    (
      (storage.foldername(name))[1] = (SELECT auth.uid()::text) OR
      EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND is_admin = true)
    )
  );

-- Policy: Users can update their own images
DROP POLICY IF EXISTS "Users can update own notice board images" ON storage.objects;
CREATE POLICY "Users can update own notice board images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'notice-board-images' AND
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );