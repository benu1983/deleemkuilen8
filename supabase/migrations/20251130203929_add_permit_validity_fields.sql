/*
  # Add Permit Validity Fields

  1. Changes
    - Add `valid_date` (date) - Voor dagvergunningen: de datum waarop deze geldig is
    - Add `valid_year` (integer) - Voor jaarvergunningen: het jaar waarvoor deze geldig is
    - Update sequence number function to include year parameter
    - Add year to permits table for sequence numbering per year

  2. Notes
    - Daily permits require valid_date
    - Yearly permits require valid_year
    - Sequence numbers reset each year for each permit type
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'valid_date'
  ) THEN
    ALTER TABLE permits ADD COLUMN valid_date date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'valid_year'
  ) THEN
    ALTER TABLE permits ADD COLUMN valid_year integer;
  END IF;
END $$;

-- Drop old function
DROP FUNCTION IF EXISTS get_next_sequence_number(text);

-- Create new function that includes year
CREATE OR REPLACE FUNCTION get_next_sequence_number(p_permit_type text, p_year integer)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  next_number integer;
BEGIN
  SELECT COALESCE(MAX(sequence_number), 0) + 1
  INTO next_number
  FROM permits
  WHERE permit_type = p_permit_type 
    AND COALESCE(valid_year, EXTRACT(YEAR FROM created_at)::integer) = p_year;
  
  RETURN next_number;
END;
$$;