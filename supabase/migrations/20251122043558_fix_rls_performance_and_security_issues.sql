/*
  # Fix RLS Performance and Security Issues

  1. RLS Performance Optimization
    - Update `user_visits` table policies to use `(select auth.uid())` instead of `auth.uid()`
    - Update `locations` table policies to use `(select auth.uid())` instead of `auth.uid()`
    - This prevents re-evaluation of auth functions for each row

  2. Remove Duplicate Policies
    - Drop duplicate permissive SELECT policy on `profiles` table
    - Keep only "Users can view all profiles" policy

  3. Fix Function Search Path
    - Update `update_locations_updated_at` function with immutable search_path

  4. Clean Up Unused Indexes
    - Remove unused indexes that are not being utilized by queries
*/

-- =====================================================
-- 1. FIX USER_VISITS TABLE RLS POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Users can view own visit data" ON user_visits;
DROP POLICY IF EXISTS "Users can insert own visit data" ON user_visits;
DROP POLICY IF EXISTS "Users can update own visit data" ON user_visits;

CREATE POLICY "Users can view own visit data"
  ON user_visits
  FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

CREATE POLICY "Users can insert own visit data"
  ON user_visits
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own visit data"
  ON user_visits
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

-- =====================================================
-- 2. FIX LOCATIONS TABLE RLS POLICIES
-- =====================================================

DROP POLICY IF EXISTS "Authenticated users can insert locations" ON locations;
DROP POLICY IF EXISTS "Users can update their own locations" ON locations;
DROP POLICY IF EXISTS "Users can delete their own locations" ON locations;

CREATE POLICY "Authenticated users can insert locations"
  ON locations
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = (select auth.uid()));

CREATE POLICY "Users can update their own locations"
  ON locations
  FOR UPDATE
  TO authenticated
  USING (author_id = (select auth.uid()))
  WITH CHECK (author_id = (select auth.uid()));

CREATE POLICY "Users can delete their own locations"
  ON locations
  FOR DELETE
  TO authenticated
  USING (author_id = (select auth.uid()));

-- =====================================================
-- 3. REMOVE DUPLICATE PROFILES POLICY
-- =====================================================

DROP POLICY IF EXISTS "Anyone can view profiles" ON profiles;

-- Keep only "Users can view all profiles" policy

-- =====================================================
-- 4. FIX FUNCTION SEARCH PATH
-- =====================================================

-- Drop trigger first, then function
DROP TRIGGER IF EXISTS set_locations_updated_at ON locations;
DROP FUNCTION IF EXISTS update_locations_updated_at();

CREATE OR REPLACE FUNCTION update_locations_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate the trigger
CREATE TRIGGER set_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW
  EXECUTE FUNCTION update_locations_updated_at();

-- =====================================================
-- 5. DROP UNUSED INDEXES
-- =====================================================

-- Drop unused indexes on locations table
DROP INDEX IF EXISTS idx_locations_created_at;
DROP INDEX IF EXISTS idx_locations_active;

-- Drop unused indexes on notices table
DROP INDEX IF EXISTS idx_notices_author_id;
DROP INDEX IF EXISTS idx_notices_location;
DROP INDEX IF EXISTS idx_notices_is_active;

-- Drop unused index on profiles table
DROP INDEX IF EXISTS idx_profiles_username;

-- Drop unused index on notice_ratings table
DROP INDEX IF EXISTS idx_notice_ratings_user_id;
