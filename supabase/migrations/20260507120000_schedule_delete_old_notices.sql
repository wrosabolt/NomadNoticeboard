/*
  # Schedule auto-deletion of old notices (and their images)

  ## Overview
  Notice board posts are time-sensitive (lost & found, items for sale, services,
  accommodation swaps, general notices). After 60 days they're almost certainly
  stale. Rather than just soft-delete with is_active = false, we hard-delete
  the row AND the associated storage images so:

    - The notice_board table doesn't accumulate dead data
    - Storage costs stay flat (deleted notice images don't linger)
    - Old contact details (emails, phone numbers) don't sit in the DB forever

  ## What this migration does
  1. Creates a SECURITY DEFINER function `delete_old_notices()` that:
       - Deletes storage objects from the `notice-board-images` bucket whose
         path's second folder (the notice_id) belongs to a notice that's
         60+ days old.
       - Then deletes the notice_board rows themselves.

     Storage path format used by AddNoticeBoardItem.tsx:
       {user_id}/{notice_id}/{timestamp}-{index}.{ext}

  2. Schedules the function to run daily at 03:30 UTC (staggered 30 mins
     after the events cleanup at 03:00 UTC).

  ## Note for Supabase users
  pg_cron must be enabled. If you ran the events auto-cleanup migration, it
  already is. Otherwise, enable it in Database -> Extensions.
*/

-- 1. Cleanup function (SECURITY DEFINER bypasses RLS for the scheduled job)
CREATE OR REPLACE FUNCTION delete_old_notices()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Step 1: Delete storage objects for notices that are about to be removed.
  -- The path's second folder is the notice_id (per AddNoticeBoardItem upload).
  DELETE FROM storage.objects
  WHERE bucket_id = 'notice-board-images'
    AND (storage.foldername(name))[2] IN (
      SELECT id::text FROM notice_board
      WHERE created_at < now() - interval '60 days'
    );

  -- Step 2: Delete the notice_board rows themselves.
  DELETE FROM notice_board
  WHERE created_at < now() - interval '60 days';
END;
$$;

COMMENT ON FUNCTION delete_old_notices() IS
  'Deletes notice_board rows and their associated storage images that are 60+ days old. Runs as SECURITY DEFINER so the scheduled job can bypass RLS.';

-- 2. Schedule the job idempotently (unschedule existing, then schedule fresh).
--    Wrapped in a DO block with WHEN OTHERS so a missing cron schema doesn't
--    kill the migration -- the function above still gets created.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'delete-old-notices') THEN
    PERFORM cron.unschedule('delete-old-notices');
  END IF;

  PERFORM cron.schedule(
    'delete-old-notices',
    '30 3 * * *',
    'SELECT delete_old_notices();'
  );
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'pg_cron not yet enabled (%). Enable it in Supabase Dashboard -> Database -> Extensions, then re-run this migration.', SQLERRM;
END $$;
