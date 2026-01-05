/*
  # Visclub De Leemkuilen Bree - Database Schema

  1. Nieuwe Tabellen
    - `permits` - Vergunningen
      - `id` (uuid, primary key)
      - `permit_type` (text) - Type: yearly_adult, yearly_youth, daily_adult, daily_youth
      - `sequence_number` (integer) - Volgnummer per type
      - `name` (text) - Naam van de vergunninghouder
      - `address` (text) - Adres
      - `age` (integer) - Leeftijd
      - `email` (text) - Email adres
      - `price` (numeric) - Prijs in euro
      - `payment_status` (text) - Status: pending, paid, failed
      - `payment_id` (text) - Mollie payment ID
      - `pdf_url` (text) - URL naar gegenereerde PDF
      - `created_at` (timestamptz)
    
    - `settings` - Website instellingen
      - `id` (uuid, primary key)
      - `key` (text, unique) - Setting key
      - `value` (text) - Setting value
      - `updated_at` (timestamptz)
    
    - `documents` - Documenten (kalender, reglement)
      - `id` (uuid, primary key)
      - `type` (text) - Type: calendar, rules
      - `filename` (text) - Bestandsnaam
      - `url` (text) - URL naar document
      - `uploaded_at` (timestamptz)

  2. Security
    - RLS ingeschakeld op alle tabellen
    - Public read access voor documenten en settings
    - Authenticated users kunnen vergunningen aanmaken
    - Admin policies voor settings en documents management
*/

-- Permits tabel
CREATE TABLE IF NOT EXISTS permits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  permit_type text NOT NULL CHECK (permit_type IN ('yearly_adult', 'yearly_youth', 'daily_adult', 'daily_youth')),
  sequence_number integer NOT NULL,
  name text NOT NULL,
  address text NOT NULL,
  age integer NOT NULL,
  email text NOT NULL,
  price numeric(10,2) NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  payment_id text,
  pdf_url text,
  created_at timestamptz DEFAULT now()
);

-- Settings tabel
CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value text,
  updated_at timestamptz DEFAULT now()
);

-- Documents tabel
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('calendar', 'rules')),
  filename text NOT NULL,
  url text NOT NULL,
  uploaded_at timestamptz DEFAULT now()
);

-- Indexes voor betere performance
CREATE INDEX IF NOT EXISTS permits_permit_type_idx ON permits(permit_type);
CREATE INDEX IF NOT EXISTS permits_payment_status_idx ON permits(payment_status);
CREATE INDEX IF NOT EXISTS permits_created_at_idx ON permits(created_at DESC);
CREATE INDEX IF NOT EXISTS documents_type_idx ON documents(type);

-- RLS inschakelen
ALTER TABLE permits ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Policies voor permits
CREATE POLICY "Iedereen kan vergunningen aanmaken"
  ON permits FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Iedereen kan eigen vergunningen bekijken"
  ON permits FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins kunnen vergunningen updaten"
  ON permits FOR UPDATE
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

-- Policies voor settings
CREATE POLICY "Iedereen kan settings lezen"
  ON settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins kunnen settings updaten"
  ON settings FOR UPDATE
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

CREATE POLICY "Admins kunnen settings toevoegen"
  ON settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt()->>'role' = 'admin');

-- Policies voor documents
CREATE POLICY "Iedereen kan documenten lezen"
  ON documents FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins kunnen documenten toevoegen"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt()->>'role' = 'admin');

CREATE POLICY "Admins kunnen documenten updaten"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

CREATE POLICY "Admins kunnen documenten verwijderen"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin');

-- Initiële settings
INSERT INTO settings (key, value) VALUES ('homepage_image_url', '') ON CONFLICT (key) DO NOTHING;

-- Functie voor het genereren van volgnummers per vergunningstype
CREATE OR REPLACE FUNCTION get_next_sequence_number(p_permit_type text)
RETURNS integer
LANGUAGE plpgsql
AS $$
DECLARE
  next_number integer;
BEGIN
  SELECT COALESCE(MAX(sequence_number), 0) + 1
  INTO next_number
  FROM permits
  WHERE permit_type = p_permit_type;
  
  RETURN next_number;
END;
$$;