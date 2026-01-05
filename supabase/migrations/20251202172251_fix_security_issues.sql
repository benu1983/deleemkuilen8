/*
  # Fix Security and Performance Issues

  1. RLS Policy Performance
    - Update policy to use (select auth.jwt()) instead of auth.jwt() to prevent per-row re-evaluation
    
  2. Remove Unused Indexes
    - Drop indexes that are not being used to reduce storage and maintenance overhead
    
  3. Fix Function Search Path Mutability
    - Add SECURITY DEFINER and set search_path for all functions to prevent search path attacks

  4. Notes
    - These fixes improve security and performance
    - All changes are backwards compatible
    - Functions with triggers must drop triggers first
*/

-- Fix RLS policy performance issue
DROP POLICY IF EXISTS "Admins kunnen vergunningen updaten" ON permits;

CREATE POLICY "Admins kunnen vergunningen updaten"
  ON permits FOR UPDATE
  TO authenticated
  USING ((select auth.jwt())->>'role' = 'admin')
  WITH CHECK ((select auth.jwt())->>'role' = 'admin');

-- Remove unused indexes
DROP INDEX IF EXISTS idx_permits_batch_id;
DROP INDEX IF EXISTS idx_permits_mollie_payment_id;
DROP INDEX IF EXISTS idx_payment_batches_mollie_payment_id;
DROP INDEX IF EXISTS permits_payment_status_idx;

-- Fix function search path mutability issues
-- Drop triggers first, then functions, then recreate with SECURITY DEFINER

-- update_permit_prices_updated_at
DROP TRIGGER IF EXISTS update_permit_prices_updated_at_trigger ON permit_prices;
DROP FUNCTION IF EXISTS update_permit_prices_updated_at() CASCADE;
CREATE OR REPLACE FUNCTION update_permit_prices_updated_at()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER update_permit_prices_updated_at_trigger
  BEFORE UPDATE ON permit_prices
  FOR EACH ROW
  EXECUTE FUNCTION update_permit_prices_updated_at();

-- set_payment_reference
DROP TRIGGER IF EXISTS set_payment_reference_trigger ON permits;
DROP FUNCTION IF EXISTS set_payment_reference() CASCADE;
DROP FUNCTION IF EXISTS generate_payment_reference() CASCADE;

CREATE OR REPLACE FUNCTION generate_payment_reference()
RETURNS text
SECURITY DEFINER
SET search_path = public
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

CREATE OR REPLACE FUNCTION set_payment_reference()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.payment_reference IS NULL THEN
    NEW.payment_reference := generate_payment_reference();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_payment_reference_trigger
  BEFORE INSERT ON permits
  FOR EACH ROW
  EXECUTE FUNCTION set_payment_reference();

-- sync_batch_status_to_permits
DROP TRIGGER IF EXISTS sync_batch_status_to_permits_trigger ON payment_batches;
DROP FUNCTION IF EXISTS sync_batch_status_to_permits() CASCADE;

CREATE OR REPLACE FUNCTION sync_batch_status_to_permits()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status = 'paid' AND OLD.status != 'paid' THEN
    UPDATE permits
    SET payment_status = 'paid'
    WHERE batch_id = NEW.id;
  ELSIF NEW.status = 'failed' AND OLD.status != 'failed' THEN
    UPDATE permits
    SET payment_status = 'failed'
    WHERE batch_id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER sync_batch_status_to_permits_trigger
  AFTER UPDATE ON payment_batches
  FOR EACH ROW
  EXECUTE FUNCTION sync_batch_status_to_permits();

-- create_payment_batch
DROP FUNCTION IF EXISTS create_payment_batch(uuid[]) CASCADE;
DROP FUNCTION IF EXISTS generate_batch_reference() CASCADE;

CREATE OR REPLACE FUNCTION generate_batch_reference()
RETURNS text
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  ref text;
  unique_ref boolean;
BEGIN
  LOOP
    ref := 'BATCH' || LPAD(floor(random() * 1000000)::text, 6, '0');
    
    SELECT NOT EXISTS (
      SELECT 1 FROM payment_batches WHERE batch_reference = ref
    ) INTO unique_ref;
    
    EXIT WHEN unique_ref;
  END LOOP;
  
  RETURN ref;
END;
$$;

CREATE OR REPLACE FUNCTION create_payment_batch(permit_ids uuid[])
RETURNS TABLE(batch_id uuid, batch_reference text, total_amount numeric)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  new_batch_id uuid;
  new_batch_reference text;
  batch_total numeric;
BEGIN
  new_batch_reference := generate_batch_reference();
  
  SELECT COALESCE(SUM(p.price), 0) INTO batch_total
  FROM permits p
  WHERE p.id = ANY(permit_ids);
  
  INSERT INTO payment_batches (batch_reference, total_amount, status)
  VALUES (new_batch_reference, batch_total, 'pending')
  RETURNING id INTO new_batch_id;
  
  UPDATE permits
  SET batch_id = new_batch_id
  WHERE id = ANY(permit_ids);
  
  RETURN QUERY
  SELECT new_batch_id, new_batch_reference, batch_total;
END;
$$;

-- get_next_sequence_number
DROP FUNCTION IF EXISTS get_next_sequence_number() CASCADE;
CREATE OR REPLACE FUNCTION get_next_sequence_number()
RETURNS integer
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  next_number integer;
BEGIN
  SELECT COALESCE(MAX(sequence_number), 0) + 1 INTO next_number FROM permits;
  RETURN next_number;
END;
$$;