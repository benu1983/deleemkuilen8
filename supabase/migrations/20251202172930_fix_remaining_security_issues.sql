/*
  # Fix Remaining Security Issues

  1. Unindexed Foreign Keys
    - Add index for permits.batch_id foreign key to improve query performance
    
  2. Fix Function Search Path Mutability
    - Fix generate_payment_reference and get_next_sequence_number functions
    - These functions were recreated but still showing as mutable

  3. Notes
    - Index improves JOIN performance on batch_id
    - Functions use SECURITY INVOKER with explicit search_path for safety
*/

-- Add index for batch_id foreign key to improve query performance
CREATE INDEX IF NOT EXISTS idx_permits_batch_id_fk ON permits(batch_id);

-- Fix function search path mutability
-- Use SECURITY INVOKER instead of SECURITY DEFINER for these functions
-- They don't need elevated privileges

DROP FUNCTION IF EXISTS generate_payment_reference() CASCADE;
CREATE OR REPLACE FUNCTION generate_payment_reference()
RETURNS text
SECURITY INVOKER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  ref text;
  unique_ref boolean;
BEGIN
  LOOP
    ref := 'VIS' || LPAD(floor(random() * 1000000)::text, 6, '0');
    
    SELECT NOT EXISTS (
      SELECT 1 FROM permits WHERE payment_reference = ref
    ) INTO unique_ref;
    
    EXIT WHEN unique_ref;
  END LOOP;
  
  RETURN ref;
END;
$$;

DROP FUNCTION IF EXISTS get_next_sequence_number() CASCADE;
CREATE OR REPLACE FUNCTION get_next_sequence_number()
RETURNS integer
SECURITY INVOKER
SET search_path = public, pg_temp
LANGUAGE plpgsql
AS $$
DECLARE
  next_number integer;
BEGIN
  SELECT COALESCE(MAX(sequence_number), 0) + 1 INTO next_number FROM permits;
  RETURN next_number;
END;
$$;