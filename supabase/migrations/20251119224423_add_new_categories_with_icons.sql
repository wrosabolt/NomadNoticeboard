/*
  # Add New Categories with Icons
  
  1. New Categories
    - Markets - For local markets, farmer's markets, and bazaars (icon: ShoppingBasket)
    - Temples - For Buddhist temples, Hindu temples, and similar religious sites (icon: Church)
    - Churches - For churches, cathedrals, and Christian religious sites (icon: Church)
  
  2. Changes
    - Adds three new category entries to the categories table with appropriate icons
    - Uses IF NOT EXISTS pattern to prevent duplicate entries
*/

-- Insert new categories if they don't already exist
INSERT INTO categories (name, slug, icon)
SELECT 'Markets', 'markets', 'ShoppingBasket'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'markets');

INSERT INTO categories (name, slug, icon)
SELECT 'Temples', 'temples', 'Church'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'temples');

INSERT INTO categories (name, slug, icon)
SELECT 'Churches', 'churches', 'Church'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE slug = 'churches');