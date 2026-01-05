/*
  # Create Permit Prices Table

  1. New Tables
    - `permit_prices`
      - `id` (uuid, primary key)
      - `permit_type` (text, unique) - yearly_adult, yearly_youth, daily_adult, daily_youth
      - `price` (numeric) - price in euros
      - `label` (text) - display label in Dutch
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `permit_prices` table
    - Add policy for public to read prices
    - Add policy for authenticated users to update prices

  3. Initial Data
    - Insert current prices for all permit types
*/

CREATE TABLE IF NOT EXISTS permit_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  permit_type text UNIQUE NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  label text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE permit_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view permit prices"
  ON permit_prices
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can update permit prices"
  ON permit_prices
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert default prices
INSERT INTO permit_prices (permit_type, price, label)
VALUES 
  ('yearly_adult', 25.00, 'Jaarvergunning Volwassenen'),
  ('yearly_youth', 15.00, 'Jaarvergunning Jeugd'),
  ('daily_adult', 5.00, 'Dagvergunning Volwassenen'),
  ('daily_youth', 3.00, 'Dagvergunning Jeugd')
ON CONFLICT (permit_type) DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_permit_prices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_permit_prices_updated_at_trigger ON permit_prices;
CREATE TRIGGER update_permit_prices_updated_at_trigger
  BEFORE UPDATE ON permit_prices
  FOR EACH ROW
  EXECUTE FUNCTION update_permit_prices_updated_at();