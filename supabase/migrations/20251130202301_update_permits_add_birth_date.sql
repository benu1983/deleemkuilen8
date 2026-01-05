/*
  # Update Permits Schema - Add Birth Date

  1. Changes
    - Add `birth_date` column to permits table (date type)
    - Keep `age` column for compatibility and reporting
    - Age will be calculated from birth_date but stored for historical accuracy

  2. Notes
    - Birth date allows precise age calculation
    - Stored age preserves age at time of permit purchase
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'birth_date'
  ) THEN
    ALTER TABLE permits ADD COLUMN birth_date date;
  END IF;
END $$;