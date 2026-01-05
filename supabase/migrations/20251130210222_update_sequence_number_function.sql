/*
  # Update sequence number function to reuse gaps

  1. Changes
    - Replace the get_next_sequence_number function
    - New logic finds the lowest available number (fills gaps)
    - If no gaps exist, uses MAX + 1 as before

  2. How it works
    - Generates a series from 1 to current max + 1
    - Finds the first number not already in use
    - This reuses numbers from deleted permits
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS get_next_sequence_number(text, integer);

-- Create new function that reuses gaps in sequence numbers
CREATE OR REPLACE FUNCTION get_next_sequence_number(p_permit_type text, p_year integer)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  next_number integer;
  max_number integer;
BEGIN
  -- Get the current maximum sequence number
  SELECT COALESCE(MAX(sequence_number), 0)
  INTO max_number
  FROM permits
  WHERE permit_type = p_permit_type 
  AND COALESCE(valid_year, EXTRACT(YEAR FROM created_at)::integer) = p_year;

  -- Find the first available number (including gaps)
  SELECT COALESCE(
    (
      SELECT s.num
      FROM generate_series(1, max_number + 1) AS s(num)
      WHERE NOT EXISTS (
        SELECT 1 
        FROM permits 
        WHERE permit_type = p_permit_type 
        AND COALESCE(valid_year, EXTRACT(YEAR FROM created_at)::integer) = p_year
        AND sequence_number = s.num
      )
      ORDER BY s.num
      LIMIT 1
    ),
    1
  )
  INTO next_number;

  RETURN next_number;
END;
$$;