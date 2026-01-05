/*
  # Update Payment Reference to Simple Format

  1. Changes
    - Replace generate_payment_reference function to create simple readable references
    - Format: "LASTNAME-FIRSTNAME-TYPE-YEAR/NUMBER"
    - Example: "Janssens-Jan-JV-2025-0001" for yearly adult permit
  
  2. Notes
    - JV = Jaarvergunning (Yearly)
    - DV = Dagvergunning (Daily)
    - More readable and searchable than mod97 structured reference
*/

-- Drop old function
DROP FUNCTION IF EXISTS generate_payment_reference();

-- Create new simple reference function
CREATE OR REPLACE FUNCTION generate_payment_reference(
  p_last_name text,
  p_first_name text,
  p_permit_type text,
  p_year int,
  p_sequence_number int
)
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  type_code text;
  reference text;
BEGIN
  -- Determine type code
  IF p_permit_type LIKE 'yearly%' THEN
    type_code := 'JV';
  ELSE
    type_code := 'DV';
  END IF;
  
  -- Create reference: LASTNAME-FIRSTNAME-TYPE-YEAR-NUMBER
  reference := UPPER(p_last_name) || '-' || 
               UPPER(p_first_name) || '-' || 
               type_code || '-' || 
               p_year::text || '-' || 
               LPAD(p_sequence_number::text, 4, '0');
  
  RETURN reference;
END;
$$;
