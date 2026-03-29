/*
  # Add Specialty Field to Profiles

  1. Changes
    - Adds `specialty` column to profiles table for nomad working specialty
    - Field stores what users do to create income (e.g., developer, designer, writer)
  
  2. Notes
    - Field is optional (nullable)
    - Users can describe their profession or income-generating activity
    - Bio field already exists in the table
*/

-- Add specialty column to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'specialty'
  ) THEN
    ALTER TABLE profiles ADD COLUMN specialty text;
  END IF;
END $$;
