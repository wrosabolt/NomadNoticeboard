/*
  # Create Event Images Storage Bucket

  ## Overview
  Creates a storage bucket for event cover images with proper security policies.
  Mirrors the pattern used by location and notice-board image buckets.

  ## Security
    - Authenticated users can upload to their own user folder
    - Anyone can view images (public read access)
    - Users can only delete their own images
    - Admins can delete any images
*/

-- Create the event-images storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-images', 'event-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Allow authenticated users to upload images to their own folder
DROP POLICY IF EXISTS "Users can upload event images" ON storage.objects;
CREATE POLICY "Users can upload event images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'event-images' AND
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );

-- Policy: Anyone can view images (public bucket)
DROP POLICY IF EXISTS "Anyone can view event images" ON storage.objects;
CREATE POLICY "Anyone can view event images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'event-images');

-- Policy: Users can delete their own images, admins can delete any
DROP POLICY IF EXISTS "Users can delete own event images" ON storage.objects;
CREATE POLICY "Users can delete own event images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'event-images' AND
    (
      (storage.foldername(name))[1] = (SELECT auth.uid()::text) OR
      EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND is_admin = true)
    )
  );

-- Policy: Users can update their own images
DROP POLICY IF EXISTS "Users can update own event images" ON storage.objects;
CREATE POLICY "Users can update own event images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'event-images' AND
    (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  );
