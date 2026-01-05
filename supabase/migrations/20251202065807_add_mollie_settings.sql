/*
  # Add Mollie Payment Settings

  1. Changes
    - Add mollie_api_key to settings table
    - Add payment_method column to permits (mollie or bank_transfer)
    - Add mollie_payment_id column to permits
    - Add mollie_payment_id column to payment_batches
    
  2. Purpose
    - Enable Mollie online payment integration
    - Track payment method used for each permit
    - Link Mollie payments to permits and batches
*/

-- Insert Mollie API key setting if not exists
INSERT INTO settings (key, value)
VALUES 
  ('mollie_api_key', '')
ON CONFLICT (key) DO NOTHING;

-- Add payment method column to permits if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'payment_method'
  ) THEN
    ALTER TABLE permits ADD COLUMN payment_method text DEFAULT 'bank_transfer' CHECK (payment_method IN ('mollie', 'bank_transfer'));
  END IF;
END $$;

-- Add mollie_payment_id to permits if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'mollie_payment_id'
  ) THEN
    ALTER TABLE permits ADD COLUMN mollie_payment_id text;
  END IF;
END $$;

-- Add mollie_payment_id to payment_batches if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payment_batches' AND column_name = 'mollie_payment_id'
  ) THEN
    ALTER TABLE payment_batches ADD COLUMN mollie_payment_id text;
  END IF;
END $$;

-- Add index on mollie_payment_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_permits_mollie_payment_id ON permits(mollie_payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_batches_mollie_payment_id ON payment_batches(mollie_payment_id);