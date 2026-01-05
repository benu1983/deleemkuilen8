/*
  # Fix Payment Batch Creation Function Permissions
  
  1. Changes
    - Update create_payment_batch function to run with SECURITY DEFINER
    - This allows the function to update permits even if the user doesn't have direct permission
  
  2. Notes
    - SECURITY DEFINER means the function runs with the privileges of the user who created it
    - This is necessary because the function needs to update permits, which may have restrictive RLS policies
*/

-- Recreate the function with SECURITY DEFINER
CREATE OR REPLACE FUNCTION create_payment_batch(permit_ids uuid[])
RETURNS TABLE(batch_id uuid, batch_ref text, total numeric)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_batch_id uuid;
  new_batch_ref text;
  batch_total numeric;
BEGIN
  -- Calculate total amount
  SELECT COALESCE(SUM(price), 0)
  INTO batch_total
  FROM permits
  WHERE id = ANY(permit_ids);
  
  -- Generate batch reference
  new_batch_ref := generate_batch_reference();
  
  -- Create payment batch
  INSERT INTO payment_batches (batch_reference, total_amount)
  VALUES (new_batch_ref, batch_total)
  RETURNING id INTO new_batch_id;
  
  -- Update permits with batch_id
  UPDATE permits
  SET batch_id = new_batch_id
  WHERE id = ANY(permit_ids);
  
  -- Return batch info
  RETURN QUERY
  SELECT new_batch_id, new_batch_ref, batch_total;
END;
$$;
