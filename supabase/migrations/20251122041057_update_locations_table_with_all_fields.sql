/*
  # Update locations table to support all location fields
  
  1. Changes
    - Add `description` field (text, nullable) - Locations can have descriptions
    - Add `price` field (text, nullable) - Optional pricing information
    - Add `price_currency` field (text, default USD) - Currency for pricing
    - Add `contact_info` field (jsonb, nullable) - Contact information
    
  2. Important Notes
    - Locations are physical places that can have full details
    - Notices are separate and will be a different type of content
*/

-- Add new fields to locations table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'locations' AND column_name = 'description'
  ) THEN
    ALTER TABLE locations ADD COLUMN description text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'locations' AND column_name = 'price'
  ) THEN
    ALTER TABLE locations ADD COLUMN price text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'locations' AND column_name = 'price_currency'
  ) THEN
    ALTER TABLE locations ADD COLUMN price_currency text DEFAULT 'USD';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'locations' AND column_name = 'contact_info'
  ) THEN
    ALTER TABLE locations ADD COLUMN contact_info jsonb;
  END IF;
END $$;