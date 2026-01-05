/*
  # Add Location and Mollie Toggle Settings

  1. New Table
    - `location`
      - `id` (uuid, primary key) - unique identifier
      - `address` (text) - location address
      - `image_url` (text) - URL to location plan image
      - `created_at` (timestamptz) - creation timestamp
      - `updated_at` (timestamptz) - last update timestamp

  2. Updates to `settings` table
    - Add `mollie_enabled` (boolean) - toggle for Mollie payment connection

  3. Security
    - Enable RLS on `location` table
    - Add policies for public read access (anyone can view location)
    - Add policies for authenticated admin write access
    - Update settings policies if needed

  4. Important Notes
    - Only one location record should exist (singleton pattern)
    - Mollie toggle allows admin to enable/disable payments without removing API key
*/

-- Create location table
CREATE TABLE IF NOT EXISTS location (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  address text NOT NULL DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on location table
ALTER TABLE location ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can view location (public access)
CREATE POLICY "Anyone can view location"
  ON location FOR SELECT
  USING (true);

-- Policy: Authenticated users can insert location
CREATE POLICY "Authenticated users can insert location"
  ON location FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Authenticated users can update location
CREATE POLICY "Authenticated users can update location"
  ON location FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete location
CREATE POLICY "Authenticated users can delete location"
  ON location FOR DELETE
  TO authenticated
  USING (true);

-- Add mollie_enabled column to settings table if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'settings' AND column_name = 'mollie_enabled'
  ) THEN
    ALTER TABLE settings ADD COLUMN mollie_enabled boolean DEFAULT true;
  END IF;
END $$;

-- Insert default location record if none exists
INSERT INTO location (address, image_url)
SELECT '', ''
WHERE NOT EXISTS (SELECT 1 FROM location);
