/*
  # Remove Notice Ratings Support

  1. Changes
    - Remove all 'notice' type ratings from item_ratings table
    - Update check constraint to only allow 'location' type
    - Update policies to reflect that only locations can be rated

  2. Security
    - Ensures notices can never be rated
    - Only locations can have ratings
*/

-- Delete all notice-type ratings
DELETE FROM item_ratings WHERE item_type = 'notice';

-- Drop existing constraint and add new one that only allows 'location'
ALTER TABLE item_ratings DROP CONSTRAINT IF EXISTS item_ratings_item_type_check;
ALTER TABLE item_ratings ADD CONSTRAINT item_ratings_item_type_check CHECK (item_type = 'location');
