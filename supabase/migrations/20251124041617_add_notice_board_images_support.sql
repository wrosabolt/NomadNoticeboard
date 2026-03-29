/*
  # Add Image Support to Notice Board

  ## Overview
  This migration adds support for up to 3 images per notice board item,
  following the same pattern used for location images.

  ## Changes
  1. New Columns
    - `image_urls` (text array) - Array of up to 3 image URLs from storage

  ## Notes
    - Images will be stored in the notice-board-images storage bucket
    - Maximum 3 images per notice
    - Images will use automatic compression like location images
*/

-- Add image_urls column to notice_board table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'notice_board' AND column_name = 'image_urls'
  ) THEN
    ALTER TABLE notice_board ADD COLUMN image_urls text[] DEFAULT ARRAY[]::text[];
  END IF;
END $$;