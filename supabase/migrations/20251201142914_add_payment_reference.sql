/*
  # Add Payment Reference Field

  1. Changes
    - Add `payment_reference` column to permits table for structured payment references
    - Add function to generate structured payment reference (mod 97 format)
  
  2. Notes
    - Structured reference format: +++XXX/XXXX/XXXXX+++
    - Uses mod 97 algorithm for Belgian structured payment references
*/

-- Add payment reference column
ALTER TABLE permits ADD COLUMN IF NOT EXISTS payment_reference text;

-- Create function to generate structured payment reference
CREATE OR REPLACE FUNCTION generate_payment_reference()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  base_number bigint;
  check_digits int;
  ref text;
BEGIN
  -- Generate a random 10-digit base number
  base_number := floor(random() * 9000000000 + 1000000000)::bigint;
  
  -- Calculate check digits using mod 97
  check_digits := 97 - (base_number % 97);
  
  -- Format as +++XXX/XXXX/XXXXX++
  ref := '+++' || 
         LPAD((base_number / 10000000)::text, 3, '0') || '/' ||
         LPAD(((base_number / 1000) % 10000)::text, 4, '0') || '/' ||
         LPAD((base_number % 1000)::text, 3, '0') ||
         LPAD(check_digits::text, 2, '0') || '+++';
  
  RETURN ref;
END;
$$;
