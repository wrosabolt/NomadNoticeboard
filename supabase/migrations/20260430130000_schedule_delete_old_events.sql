/*
  # Schedule auto-deletion of old events

  ## Overview
  Events should be cleaned out of the database 24 hours after they finish, so the
  events table doesn't grow forever and so users only see relevant upcoming items
  in any "all events" admin view.

  ## What this migration does
  1. Creates a SECURITY DEFINER function `delete_old_events()` that removes any
     event where:
       - end_at is set AND end_at < now() - 24h, OR
       - end_at is null AND start_at < now() - 24h
     SECURITY DEFINER lets the cron job bypass RLS (RLS is for user actions, not
     scheduled maintenance).

  2. Enables the pg_cron extension if it isn't already.

  3. Schedules the function to run daily at 03:00 UTC.

  ## Note for Supabase users
  pg_cron must be enabled in your Supabase project. If `CREATE EXTENSION` fails,
  enable pg_cron from the dashboard: Database -> Extensions -> search "pg_cron"
  -> toggle ON, then re-run this migration.
*/

-- 1. The cleanup function
CREATE OR REPLACE FUNCTION delete_old_events()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM events
  WHERE
    (end_at IS NOT NULL AND end_at < now() - interval '24 hours')
    OR (end_at IS NULL AND start_at < now() - interval '24 hours');
END;
$$;

COMMENT ON FUNCTION delete_old_events() IS
  'Deletes events more than 24 hours past their finish time (or 24 hours past start_at if end_at is null). Runs as SECURITY DEFINER so the scheduled job can bypass RLS.';

-- 2. Make sure pg_cron is on
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 3. Schedule the job idempotently (unschedule existing, then schedule fresh).
--    Wrapped in a DO block so a missing cron schema (pg_cron not yet enabled)
--    doesn't kill the whole migration -- the function above still gets created.
--    WHEN OTHERS catches any failure (missing schema, missing table, etc.) without
--    relying on Postgres-specific exception names that vary between versions.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'delete-old-events') THEN
    PERFORM cron.unschedule('delete-old-events');
  END IF;

  PERFORM cron.schedule(
    'delete-old-events',
    '0 3 * * *',
    'SELECT delete_old_events();'
  );
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'pg_cron not yet enabled (%). Enable it in Supabase Dashboard -> Database -> Extensions, then re-run this migration to schedule the job.', SQLERRM;
END $$;
