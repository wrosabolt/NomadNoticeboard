/*
  # Add Multiple Images Support

  1. Changes
    - Change image_url column to images array to support up to 5 photos
    - Add address field for full address storage
  
  2. Notes
    - Existing image_url column will be dropped and replaced with images array
    - No data loss concern as table is currently empty
*/

-- Add address column for full address
ALTER TABLE notices 
ADD COLUMN IF NOT EXISTS address text;

-- Drop old single image column
ALTER TABLE notices 
DROP COLUMN IF EXISTS image_url;

-- Add new images array column (up to 5 images)
ALTER TABLE notices 
ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}';
