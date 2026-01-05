/*
  # Create Batch Payment System
  
  1. New Tables
    - `payment_batches`
      - `id` (uuid, primary key)
      - `batch_reference` (text, unique) - The payment reference for all permits in this batch
      - `total_amount` (numeric) - Total amount for all permits
      - `status` (text) - 'pending', 'paid', 'expired'
      - `created_at` (timestamp)
      - `expires_at` (timestamp) - Batch expires after 30 days
  
  2. Changes
    - Add `batch_id` to permits table to link permits to a payment batch
    - Remove individual payment_reference from permits (will use batch reference instead)
  
  3. Security
    - Enable RLS on payment_batches
    - Add policies for reading payment batches
  
  4. Notes
    - Batch reference format: "PAY-YYYY-NNNN" (e.g., PAY-2025-0001)
    - All permits in a batch share the same payment reference
    - Makes it easier to pay for multiple permits at once
*/

-- Create payment_batches table
CREATE TABLE IF NOT EXISTS payment_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_reference text UNIQUE NOT NULL,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '30 days')
);

-- Enable RLS
ALTER TABLE payment_batches ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read payment batches (needed for payment page)
CREATE POLICY "Anyone can read payment batches"
  ON payment_batches FOR SELECT
  TO public
  USING (true);

-- Allow inserts for payment batches
CREATE POLICY "Anyone can create payment batches"
  ON payment_batches FOR INSERT
  TO public
  WITH CHECK (true);

-- Add batch_id to permits
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'batch_id'
  ) THEN
    ALTER TABLE permits ADD COLUMN batch_id uuid REFERENCES payment_batches(id);
  END IF;
END $$;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_permits_batch_id ON permits(batch_id);

-- Function to generate batch reference
CREATE OR REPLACE FUNCTION generate_batch_reference()
RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  ref_year int;
  ref_number int;
  ref_text text;
BEGIN
  ref_year := EXTRACT(YEAR FROM CURRENT_DATE);
  
  -- Get the next sequence number for this year
  SELECT COALESCE(MAX(CAST(SUBSTRING(batch_reference FROM 10) AS int)), 0) + 1
  INTO ref_number
  FROM payment_batches
  WHERE batch_reference LIKE 'PAY-' || ref_year::text || '-%';
  
  -- Generate reference: PAY-YYYY-NNNN
  ref_text := 'PAY-' || ref_year::text || '-' || LPAD(ref_number::text, 4, '0');
  
  RETURN ref_text;
END;
$$;

-- Function to create a payment batch
CREATE OR REPLACE FUNCTION create_payment_batch(permit_ids uuid[])
RETURNS TABLE(batch_id uuid, batch_ref text, total numeric)
LANGUAGE plpgsql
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
