/*
  # Add DELETE policy for permits table

  1. Changes
    - Add DELETE policy for authenticated users to delete permits
    - This allows admin users to delete unpaid or invalid permits

  2. Security
    - Only authenticated users can delete permits
    - This works with the existing admin authentication system
*/

-- Add DELETE policy for permits
CREATE POLICY "Authenticated users kunnen vergunningen verwijderen"
  ON permits FOR DELETE
  TO authenticated
  USING (true);