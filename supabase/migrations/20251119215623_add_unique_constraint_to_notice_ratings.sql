/*
  # Add unique constraint to notice_ratings

  1. Changes
    - Add unique constraint on (notice_id, user_id) to prevent duplicate ratings from the same user
    - This ensures one user can only rate a notice once (they can update their rating, but not create duplicates)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'notice_ratings_notice_id_user_id_key'
  ) THEN
    ALTER TABLE notice_ratings
    ADD CONSTRAINT notice_ratings_notice_id_user_id_key UNIQUE (notice_id, user_id);
  END IF;
END $$;
