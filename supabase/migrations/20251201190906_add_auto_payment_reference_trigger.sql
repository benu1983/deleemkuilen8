/*
  # Add Automatic Payment Reference Generation
  
  1. Changes
    - Create trigger to automatically generate payment_reference on permit insert
    - Ensures every new permit gets a payment_reference immediately
  
  2. Notes
    - Trigger fires BEFORE INSERT to set payment_reference
    - Uses the sequence_number that was just generated
    - No more manual updates needed
*/

-- Create trigger function
CREATE OR REPLACE FUNCTION set_payment_reference()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Generate payment reference using the sequence number
  NEW.payment_reference := generate_payment_reference(
    NEW.last_name,
    NEW.first_name,
    NEW.permit_type,
    COALESCE(NEW.valid_year, EXTRACT(YEAR FROM CURRENT_DATE)::int),
    NEW.sequence_number
  );
  
  RETURN NEW;
END;
$$;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS trigger_set_payment_reference ON permits;

-- Create trigger
CREATE TRIGGER trigger_set_payment_reference
  BEFORE INSERT ON permits
  FOR EACH ROW
  EXECUTE FUNCTION set_payment_reference();
