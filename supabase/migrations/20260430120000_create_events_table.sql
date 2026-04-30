/*
  # Create events table

  1. New Tables
    - `events`
      - `id` (uuid, primary key) - Unique identifier
      - `type` (text) - Event type: 'online_meetup', 'in_person_meetup', or 'local_event'
      - `title` (text) - Event title
      - `description` (text) - Event description
      - `author_id` (uuid) - ID of the user who created the event
      - `start_at` (timestamptz) - Event start date and time (required)
      - `end_at` (timestamptz, nullable) - Event end date and time (optional)
      - `city` (text) - City (required for all event types, even online)
      - `country` (text) - Country (required for all event types, even online)
      - `venue_name` (text, nullable) - Venue name (for in-person/local events)
      - `venue_address` (text, nullable) - Full street address (for in-person/local events)
      - `latitude` (numeric, nullable) - Latitude (for in-person/local map pin)
      - `longitude` (numeric, nullable) - Longitude (for in-person/local map pin)
      - `online_url` (text, nullable) - Meeting URL (for online events)
      - `online_platform` (text, nullable) - Platform name e.g. Zoom, Meet, Discord
      - `contact_email` (text, nullable) - Host contact email
      - `contact_phone` (text, nullable) - Host contact phone
      - `images` (text array) - Cover image URLs (typically one)
      - `category_id` (uuid array, nullable) - Optional category tags
      - `is_active` (boolean) - Whether the event is visible
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Constraints
    - `type` must be one of the three allowed values
    - At least one contact method (email OR phone) is required
    - For online events, `online_url` must be provided
    - For in-person/local events, `venue_address` must be provided

  3. Security
    - Enable RLS on `events` table
    - Authenticated users can view all active events
    - Authenticated users can insert their own events
    - Users can update/delete their own events
    - Admins can delete any event

  4. Indexes
    - On `author_id` for "my events" queries
    - On `start_at` for chronological listing
    - On `type` for filtering by event type
    - On `is_active` for filtering active events
*/

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('online_meetup', 'in_person_meetup', 'local_event')),
  title text NOT NULL,
  description text NOT NULL,
  author_id uuid NOT NULL REFERENCES profiles(id),
  start_at timestamptz NOT NULL,
  end_at timestamptz,
  city text NOT NULL,
  country text NOT NULL,
  venue_name text,
  venue_address text,
  latitude numeric,
  longitude numeric,
  online_url text,
  online_platform text,
  contact_email text,
  contact_phone text,
  images text[] DEFAULT '{}',
  category_id uuid[],
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),

  -- At least one contact method required
  CONSTRAINT events_has_contact CHECK (
    contact_email IS NOT NULL OR contact_phone IS NOT NULL
  ),

  -- Online events must have a meeting URL
  CONSTRAINT events_online_has_url CHECK (
    type <> 'online_meetup' OR online_url IS NOT NULL
  ),

  -- In-person and local events must have a venue address
  CONSTRAINT events_in_person_has_venue CHECK (
    type = 'online_meetup' OR venue_address IS NOT NULL
  ),

  -- End time, when present, must be after start time
  CONSTRAINT events_end_after_start CHECK (
    end_at IS NULL OR end_at > start_at
  )
);

-- Enable RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone authenticated can view active events
CREATE POLICY "Anyone can view active events"
  ON events
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Policy: Authenticated users can insert their own events
CREATE POLICY "Authenticated users can insert events"
  ON events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Policy: Users can update their own events
CREATE POLICY "Users can update their own events"
  ON events
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Policy: Users can delete their own events; admins can delete any event
CREATE POLICY "Users can delete their own events or admins can delete any"
  ON events
  FOR DELETE
  TO authenticated
  USING (
    auth.uid() = author_id
    OR EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_events_author_id ON events(author_id);
CREATE INDEX IF NOT EXISTS idx_events_start_at ON events(start_at);
CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
CREATE INDEX IF NOT EXISTS idx_events_active ON events(is_active);
CREATE INDEX IF NOT EXISTS idx_events_city_country ON events(city, country);

-- updated_at trigger
CREATE OR REPLACE FUNCTION update_events_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE FUNCTION update_events_updated_at();
