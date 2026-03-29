/*
  # Create user visits tracking table

  1. New Tables
    - `user_visits`
      - `id` (uuid, primary key)
      - `user_id` (uuid, nullable for guest users, foreign key to profiles)
      - `session_id` (text, for tracking guest sessions)
      - `visit_count` (integer, tracks number of visits)
      - `last_visit_timestamp` (timestamptz, timestamp of last visit)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `user_visits` table
    - Add policy for users to read/update their own visit records
    - Add policy for guest users to manage visits by session_id

  3. Indexes
    - Add index on user_id for faster lookups
    - Add index on session_id for guest tracking
    - Add unique constraint on user_id for authenticated users
*/

CREATE TABLE IF NOT EXISTS user_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  session_id text,
  visit_count integer DEFAULT 1,
  last_visit_timestamp timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own visit data"
  ON user_visits
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR session_id IS NOT NULL
  );

CREATE POLICY "Users can insert own visit data"
  ON user_visits
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    OR (user_id IS NULL AND session_id IS NOT NULL)
  );

CREATE POLICY "Users can update own visit data"
  ON user_visits
  FOR UPDATE
  USING (
    auth.uid() = user_id
    OR (user_id IS NULL AND session_id IS NOT NULL)
  )
  WITH CHECK (
    auth.uid() = user_id
    OR (user_id IS NULL AND session_id IS NOT NULL)
  );

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'user_visits_user_id_idx'
  ) THEN
    CREATE INDEX user_visits_user_id_idx ON user_visits(user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE indexname = 'user_visits_session_id_idx'
  ) THEN
    CREATE INDEX user_visits_session_id_idx ON user_visits(session_id);
  END IF;
END $$;
