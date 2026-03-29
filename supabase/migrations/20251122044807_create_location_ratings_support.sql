/*
  # Add Location Ratings Support

  1. Changes
    - Rename `notice_ratings` to `item_ratings` to support both notices and locations
    - Change `notice_id` to `item_id` 
    - Add `item_type` column to distinguish between 'notice' and 'location'
    - Update all constraints and indexes
    - Create new RLS policies for the renamed table

  2. Security
    - Enable RLS on `item_ratings` table
    - Users can view all ratings
    - Users can only insert their own ratings
    - Users can only update their own ratings
    - Users can only delete their own ratings
*/

-- Create new item_ratings table with support for both notices and locations
CREATE TABLE IF NOT EXISTS item_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL,
  item_type text NOT NULL CHECK (item_type IN ('notice', 'location')),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT item_ratings_unique UNIQUE (item_id, user_id)
);

-- Migrate existing data from notice_ratings if it exists
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'notice_ratings') THEN
    INSERT INTO item_ratings (id, item_id, item_type, user_id, rating, review, created_at)
    SELECT id, notice_id, 'notice', user_id, rating, review, created_at
    FROM notice_ratings
    ON CONFLICT (item_id, user_id) DO NOTHING;
    
    -- Drop old table
    DROP TABLE IF EXISTS notice_ratings;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE item_ratings ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view ratings"
  ON item_ratings
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert ratings"
  ON item_ratings
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update their own ratings"
  ON item_ratings
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete their own ratings"
  ON item_ratings
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_item_ratings_item_id ON item_ratings(item_id);
CREATE INDEX IF NOT EXISTS idx_item_ratings_user_id ON item_ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_item_ratings_item_type ON item_ratings(item_type);
