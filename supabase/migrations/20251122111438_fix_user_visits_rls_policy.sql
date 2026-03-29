/*
  # Fix user_visits RLS policies
  
  1. Changes
    - Update INSERT policy to properly handle authenticated users
    - Ensure users can insert their own visit records
    
  2. Security
    - Maintain restrictive RLS while allowing legitimate inserts
    - Authenticated users can only insert records with their own user_id
    - Guest users can only insert records with session_id
*/

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Users can insert own visit data" ON user_visits;

-- Create new INSERT policy with proper checks
CREATE POLICY "Users can insert own visit data"
  ON user_visits
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
  );

-- Create separate INSERT policy for anonymous users
CREATE POLICY "Guests can insert visit data"
  ON user_visits
  FOR INSERT
  TO anon
  WITH CHECK (
    user_id IS NULL AND session_id IS NOT NULL
  );
