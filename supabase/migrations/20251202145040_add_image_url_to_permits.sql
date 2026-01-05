/*
  # Add image URL field to permits

  1. Changes
    - Add `image_url` column to permits table to store the generated permit image
    - This will be used alongside pdf_url to provide both formats

  2. Security
    - No RLS changes needed, inherits existing policies
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE permits ADD COLUMN image_url text;
  END IF;
END $$;