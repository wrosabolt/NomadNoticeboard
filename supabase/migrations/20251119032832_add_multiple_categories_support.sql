/*
  # Add Multiple Categories Support

  1. Changes
    - Change `category_id` column from uuid to uuid[] to support multiple categories
    - Update existing data to use array format
    - Update foreign key constraint
  
  2. Security
    - No RLS changes needed
*/

-- First, check if we need to update existing data
DO $$
BEGIN
  -- Drop the existing foreign key constraint
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'notices_category_id_fkey' 
    AND table_name = 'notices'
  ) THEN
    ALTER TABLE notices DROP CONSTRAINT notices_category_id_fkey;
  END IF;
END $$;

-- Create a temporary column for the array
ALTER TABLE notices ADD COLUMN IF NOT EXISTS category_ids uuid[];

-- Migrate existing data: convert single category_id to array
UPDATE notices 
SET category_ids = ARRAY[category_id]::uuid[]
WHERE category_id IS NOT NULL AND category_ids IS NULL;

-- Drop the old column
ALTER TABLE notices DROP COLUMN IF EXISTS category_id;

-- Rename the new column
ALTER TABLE notices RENAME COLUMN category_ids TO category_id;

-- Add constraint to ensure at least one category
ALTER TABLE notices ADD CONSTRAINT notices_category_id_not_empty 
CHECK (array_length(category_id, 1) > 0);
