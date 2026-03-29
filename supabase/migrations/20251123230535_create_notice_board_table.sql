/*
  # Create Notice Board Table

  ## Overview
  This migration creates a bulletin-style notice board system where users can post
  simple notices like "Lost Camera", "Gimbal for sale", "Wallet found", etc.
  These are distinct from location-based posts and appear as yellow post-it note pins on the map.

  ## 1. New Tables
    - `notice_board`
      - `id` (uuid, primary key) - Unique identifier for each notice
      - `title` (text, required) - Short description/headline
      - `notice_details` (text, required) - Full notice description
      - `author_id` (uuid, foreign key to profiles) - Who created the notice
      - `city` (text, required) - City where notice is relevant
      - `country` (text, required) - Country where notice is relevant
      - `contact_details` (jsonb) - Contact info (email, phone, line_id, whatsapp)
      - `latitude` (numeric, nullable) - Geocoded latitude for map display
      - `longitude` (numeric, nullable) - Geocoded longitude for map display
      - `is_active` (boolean, default true) - Soft delete flag
      - `created_at` (timestamptz) - When notice was created
      - `updated_at` (timestamptz) - When notice was last updated

  ## 2. Security
    - Enable RLS on `notice_board` table
    - Authenticated users can view active notices
    - Users can create their own notices
    - Users can update only their own notices
    - Users can delete only their own notices
    - Admins can delete any notice

  ## 3. Indexes
    - Index on author_id for fast user notice lookups
    - Index on city and country for location-based filtering
    - Index on created_at for chronological sorting
    - Index on is_active for filtering active notices

  ## 4. Triggers
    - Automatically update updated_at timestamp on changes
*/

-- Create notice_board table
CREATE TABLE IF NOT EXISTS notice_board (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  notice_details text NOT NULL,
  author_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  city text NOT NULL,
  country text NOT NULL,
  contact_details jsonb DEFAULT '{}'::jsonb,
  latitude numeric(10, 8),
  longitude numeric(11, 8),
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_notice_board_author_id ON notice_board(author_id);
CREATE INDEX IF NOT EXISTS idx_notice_board_city ON notice_board(city);
CREATE INDEX IF NOT EXISTS idx_notice_board_country ON notice_board(country);
CREATE INDEX IF NOT EXISTS idx_notice_board_created_at ON notice_board(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notice_board_is_active ON notice_board(is_active);
CREATE INDEX IF NOT EXISTS idx_notice_board_location ON notice_board(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE notice_board ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Authenticated users can view active notices
CREATE POLICY "Authenticated users can view active notices"
  ON notice_board
  FOR SELECT
  TO authenticated
  USING (is_active = true OR author_id = (SELECT auth.uid()));

-- RLS Policy: Users can insert their own notices
CREATE POLICY "Users can create own notices"
  ON notice_board
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = (SELECT auth.uid()));

-- RLS Policy: Users can update their own notices
CREATE POLICY "Users can update own notices"
  ON notice_board
  FOR UPDATE
  TO authenticated
  USING (author_id = (SELECT auth.uid()))
  WITH CHECK (author_id = (SELECT auth.uid()));

-- RLS Policy: Users can delete their own notices, admins can delete any
CREATE POLICY "Users can delete own notices"
  ON notice_board
  FOR DELETE
  TO authenticated
  USING (
    author_id = (SELECT auth.uid()) OR
    EXISTS (SELECT 1 FROM profiles WHERE id = (SELECT auth.uid()) AND is_admin = true)
  );

-- Add trigger to auto-update updated_at timestamp
CREATE TRIGGER set_notice_board_updated_at
  BEFORE UPDATE ON notice_board
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();