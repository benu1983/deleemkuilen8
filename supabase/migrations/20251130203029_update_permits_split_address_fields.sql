/*
  # Update Permits Schema - Split Address Fields

  1. Changes
    - Add individual address fields to permits table:
      - `street` (text) - Straatnaam
      - `house_number` (text) - Huisnummer (text to support 12A, etc)
      - `postal_code` (text) - Postcode
      - `city` (text) - Stad
      - `country` (text) - Land
    - Keep `address` column for backward compatibility

  2. Notes
    - New permits will use individual fields
    - Existing permits retain their combined address field
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'street'
  ) THEN
    ALTER TABLE permits ADD COLUMN street text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'house_number'
  ) THEN
    ALTER TABLE permits ADD COLUMN house_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'postal_code'
  ) THEN
    ALTER TABLE permits ADD COLUMN postal_code text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'city'
  ) THEN
    ALTER TABLE permits ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'country'
  ) THEN
    ALTER TABLE permits ADD COLUMN country text DEFAULT 'België';
  END IF;
END $$;