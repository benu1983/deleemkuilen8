/*
  # Sync Payment Batch Status to Permits

  1. Changes
    - Add a trigger that automatically updates permit payment status when batch status changes
    - When a payment_batch status changes to 'paid', all permits in that batch are marked as paid
    - When a payment_batch status changes to 'pending', all permits in that batch are marked as pending

  2. Notes
    - This ensures data consistency between batches and permits
    - The trigger runs automatically on every batch status update
*/

-- Add payment_status column to permits if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'permits' AND column_name = 'payment_status'
  ) THEN
    ALTER TABLE permits ADD COLUMN payment_status text DEFAULT 'pending';
  END IF;
END $$;

-- Create trigger function
CREATE OR REPLACE FUNCTION sync_batch_status_to_permits()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update all permits in this batch with the new status
  UPDATE permits
  SET payment_status = NEW.status
  WHERE batch_id = NEW.id;
  
  RETURN NEW;
END;
$$;

-- Create trigger
DROP TRIGGER IF EXISTS on_batch_status_change ON payment_batches;

CREATE TRIGGER on_batch_status_change
  AFTER UPDATE OF status ON payment_batches
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION sync_batch_status_to_permits();
