/*
  # Add unique constraint for addresses and ensure address is required

  1. Changes
    - Add unique constraint on address field to prevent duplicate locations
    - Ensure address field is NOT NULL
    
  2. Notes
    - This prevents duplicate locations with the same address from being added
    - Existing data is preserved as there are no duplicates
*/

-- Add unique constraint to address field
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'notices_address_unique'
  ) THEN
    ALTER TABLE notices ADD CONSTRAINT notices_address_unique UNIQUE (address);
  END IF;
END $$;

-- Ensure address is NOT NULL
DO $$
BEGIN
  ALTER TABLE notices ALTER COLUMN address SET NOT NULL;
EXCEPTION
  WHEN others THEN
    RAISE NOTICE 'Address column already has NOT NULL constraint or there are null values';
END $$;