/*
  # Fix User Signup Process

  1. Changes
    - Update handle_new_user function to include email and full_name
    - Create trigger to automatically create profile when user signs up
  
  2. Security
    - Function uses SECURITY DEFINER to bypass RLS for profile creation
*/

-- Drop existing function to recreate it with correct columns
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;

-- Create improved function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username, full_name, is_admin)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    false
  );
  RETURN new;
END;
$$;

-- Create trigger on auth.users table
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
