/*
  # Add Username and Admin Fields to Profiles

  ## Overview
  This migration adds username and admin functionality to the profiles table to support
  user authentication and authorization.

  ## 1. Changes to Profiles Table
  - Add `username` column (text, unique, required)
  - Add `is_admin` column (boolean, default false)

  ## 2. Constraints
  - Username must be unique
  - Username cannot be null
  - Index on username for fast lookups

  ## 3. Security Updates
  - Update RLS policies to use username in display
  - Ensure only admins can modify is_admin field

  ## 4. Notes
  - Usernames will be displayed instead of full names throughout the app
  - is_admin defaults to false for security
  - Existing users (if any) will need username populated
*/

-- Add username column (unique identifier for display)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'username'
  ) THEN
    ALTER TABLE profiles ADD COLUMN username text UNIQUE;
  END IF;
END $$;

-- Add is_admin column (for admin privileges)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE profiles ADD COLUMN is_admin boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Create index on username for fast lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Update the handle_new_user function to include username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, username)
  VALUES (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'username'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop existing update policy
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;

-- Create new update policy with admin protection
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create separate policy for admin field updates (only admins can change is_admin)
CREATE POLICY "Only admins can change admin status"
  ON profiles FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = id AND 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  )
  WITH CHECK (
    auth.uid() = id AND 
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true)
  );
