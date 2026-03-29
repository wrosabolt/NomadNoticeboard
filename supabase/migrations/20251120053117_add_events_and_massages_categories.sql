/*
  # Add Events and Massages Categories

  1. Changes
    - Adds "Events" category with Calendar icon
    - Adds "Massages" category with Heart icon
  
  2. Categories Added
    - Events: For concerts, festivals, meetups, and other events
    - Massages: For massage parlors, spas, and wellness centers
*/

-- Add Events category
INSERT INTO categories (name, icon, slug)
VALUES ('Events', 'Calendar', 'events')
ON CONFLICT (name) DO NOTHING;

-- Add Massages category
INSERT INTO categories (name, icon, slug)
VALUES ('Massages', 'Heart', 'massages')
ON CONFLICT (name) DO NOTHING;
