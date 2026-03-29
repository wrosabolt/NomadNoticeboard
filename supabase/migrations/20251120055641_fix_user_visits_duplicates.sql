/*
  # Fix user_visits table duplicates

  1. Changes
    - Delete duplicate records, keeping only the most recent one
    - Add unique constraint to prevent future duplicates
    
  2. Security
    - No changes to RLS policies needed
*/

-- Delete duplicates for authenticated users, keep the most recent
DELETE FROM user_visits a USING user_visits b
WHERE a.id < b.id 
  AND a.user_id IS NOT NULL 
  AND a.user_id = b.user_id;

-- Delete duplicates for guest sessions, keep the most recent
DELETE FROM user_visits a USING user_visits b
WHERE a.id < b.id 
  AND a.session_id IS NOT NULL 
  AND a.session_id = b.session_id;

-- Add unique constraint for authenticated users
CREATE UNIQUE INDEX IF NOT EXISTS unique_user_visits_user_id 
  ON user_visits(user_id) 
  WHERE user_id IS NOT NULL;

-- Add unique constraint for guest sessions
CREATE UNIQUE INDEX IF NOT EXISTS unique_user_visits_session_id 
  ON user_visits(session_id) 
  WHERE session_id IS NOT NULL;
