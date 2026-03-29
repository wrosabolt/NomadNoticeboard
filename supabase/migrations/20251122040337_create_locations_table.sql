/*
  # Create locations table
  
  1. New Tables
    - `locations`
      - `id` (uuid, primary key) - Unique identifier for the location
      - `name` (text) - Name of the location (e.g., "Chanaplace", "Wrap Hotel")
      - `address` (text, unique) - Full address of the location
      - `latitude` (numeric, nullable) - Latitude coordinate
      - `longitude` (numeric, nullable) - Longitude coordinate
      - `category_id` (uuid array, nullable) - Array of category IDs
      - `images` (text array, default empty) - Array of image URLs
      - `author_id` (uuid) - ID of the user who added the location
      - `is_active` (boolean, default true) - Whether the location is active
      - `created_at` (timestamptz, default now()) - Timestamp of creation
      - `updated_at` (timestamptz, default now()) - Timestamp of last update
      
  2. Security
    - Enable RLS on `locations` table
    - Add policy for authenticated users to read all active locations
    - Add policy for authenticated users to insert their own locations
    - Add policy for users to update their own locations
    - Add policy for users to delete their own locations
    
  3. Important Notes
    - Locations are separate from notices - they represent physical places
    - Locations do not have descriptions or prices (unlike notices)
    - This table will be used for the map view and location references
*/

-- Create locations table
CREATE TABLE IF NOT EXISTS locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text UNIQUE NOT NULL,
  latitude numeric,
  longitude numeric,
  category_id uuid[] CHECK (array_length(category_id, 1) > 0),
  images text[] DEFAULT '{}',
  author_id uuid NOT NULL REFERENCES profiles(id),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view active locations
CREATE POLICY "Anyone can view active locations"
  ON locations
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Policy: Authenticated users can insert locations
CREATE POLICY "Authenticated users can insert locations"
  ON locations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Policy: Users can update their own locations
CREATE POLICY "Users can update their own locations"
  ON locations
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Policy: Users can delete their own locations
CREATE POLICY "Users can delete their own locations"
  ON locations
  FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Create index for faster location queries
CREATE INDEX IF NOT EXISTS idx_locations_author_id ON locations(author_id);
CREATE INDEX IF NOT EXISTS idx_locations_created_at ON locations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_locations_active ON locations(is_active);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_locations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW
  EXECUTE FUNCTION update_locations_updated_at();