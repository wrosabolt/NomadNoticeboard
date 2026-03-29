/*
  # Fix Security and Performance Issues

  This migration addresses several security and performance issues:

  ## 1. Performance Improvements
    - Add missing index on `notice_ratings.user_id` foreign key
    - Optimize all RLS policies to use `(select auth.uid())` pattern instead of `auth.uid()` to prevent re-evaluation per row
    - Fix function search_path mutability for `handle_new_user` and `handle_updated_at`

  ## 2. Security Improvements
    - Consolidate multiple permissive UPDATE policies on profiles table into a single restrictive approach
    - Ensure admin-only operations are properly isolated

  ## Changes Made
    - Added index: `idx_notice_ratings_user_id` on `notice_ratings(user_id)`
    - Dropped and recreated all RLS policies with optimized `(select auth.uid())` pattern
    - Dropped duplicate UPDATE policies on profiles and created single consolidated policy with proper admin checks
    - Updated functions with explicit search_path settings
*/

-- Add missing index on notice_ratings.user_id
CREATE INDEX IF NOT EXISTS idx_notice_ratings_user_id ON public.notice_ratings(user_id);

-- Drop all existing RLS policies to recreate them with optimized pattern
DROP POLICY IF EXISTS "Users can view active notices" ON public.notices;
DROP POLICY IF EXISTS "Users can insert own notices" ON public.notices;
DROP POLICY IF EXISTS "Users can update own notices" ON public.notices;
DROP POLICY IF EXISTS "Users can delete own notices" ON public.notices;
DROP POLICY IF EXISTS "Users can view all ratings" ON public.notice_ratings;
DROP POLICY IF EXISTS "Users can insert own ratings" ON public.notice_ratings;
DROP POLICY IF EXISTS "Users can update own ratings" ON public.notice_ratings;
DROP POLICY IF EXISTS "Users can delete own ratings" ON public.notice_ratings;
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Only admins can change admin status" ON public.profiles;

-- Recreate notices policies with optimized pattern
CREATE POLICY "Users can view active notices"
  ON public.notices
  FOR SELECT
  TO authenticated
  USING (is_active = true OR author_id = (select auth.uid()));

CREATE POLICY "Users can insert own notices"
  ON public.notices
  FOR INSERT
  TO authenticated
  WITH CHECK (author_id = (select auth.uid()));

CREATE POLICY "Users can update own notices"
  ON public.notices
  FOR UPDATE
  TO authenticated
  USING (author_id = (select auth.uid()))
  WITH CHECK (author_id = (select auth.uid()));

CREATE POLICY "Users can delete own notices"
  ON public.notices
  FOR DELETE
  TO authenticated
  USING (author_id = (select auth.uid()));

-- Recreate notice_ratings policies with optimized pattern
CREATE POLICY "Users can view all ratings"
  ON public.notice_ratings
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own ratings"
  ON public.notice_ratings
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can update own ratings"
  ON public.notice_ratings
  FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()))
  WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY "Users can delete own ratings"
  ON public.notice_ratings
  FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

-- Recreate profiles policies with optimized pattern and consolidated UPDATE policy
CREATE POLICY "Anyone can view profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (id = (select auth.uid()));

-- Single UPDATE policy that handles both regular updates and admin restrictions
CREATE POLICY "Users can update own profile with admin restrictions"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (
    id = (select auth.uid()) AND
    -- Prevent non-admins from changing admin status
    (
      is_admin = (SELECT is_admin FROM public.profiles WHERE id = (select auth.uid())) OR
      (SELECT is_admin FROM public.profiles WHERE id = (select auth.uid())) = true
    )
  );

-- Fix function search_path issues
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, is_admin)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    false
  );
  RETURN new;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$;