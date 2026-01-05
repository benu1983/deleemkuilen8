/*
  # Add Mollie Payments Enabled Setting

  1. Changes
    - Add new setting to enable/disable Mollie payments
    - Default value is 'true' (enabled)
    - This allows admins to temporarily stop accepting payments

  2. Security
    - Uses existing RLS policies on settings table
*/

-- Insert the new setting with default value 'true' (payments enabled)
INSERT INTO settings (key, value)
VALUES ('mollie_payments_enabled', 'true')
ON CONFLICT (key) DO NOTHING;