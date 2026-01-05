/*
  # Remove Mollie Settings

  1. Changes
    - Remove mollie_enabled column from settings table
    - This field is no longer needed as we're switching to bank transfers only
  
  2. Notes
    - Bank transfer is now the only payment method
    - Mollie integration is being removed
*/

ALTER TABLE settings DROP COLUMN IF EXISTS mollie_enabled;
