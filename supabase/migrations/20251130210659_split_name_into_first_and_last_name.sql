/*
  # Split name field into first name and last name

  1. Changes
    - Add first_name column to permits table
    - Add last_name column to permits table
    - Keep existing name column for backwards compatibility
    - Update existing records to split name into first and last name

  2. Notes
    - Existing name data will be split on first space
    - First word becomes first_name, rest becomes last_name
*/

-- Add new columns
ALTER TABLE permits ADD COLUMN IF NOT EXISTS first_name text;
ALTER TABLE permits ADD COLUMN IF NOT EXISTS last_name text;

-- Split existing names (first word = first name, rest = last name)
UPDATE permits
SET 
  first_name = SPLIT_PART(name, ' ', 1),
  last_name = TRIM(SUBSTRING(name FROM LENGTH(SPLIT_PART(name, ' ', 1)) + 1))
WHERE first_name IS NULL AND name IS NOT NULL;