/*
  # Fix Settings and Documents RLS Policies

  1. Changes
    - Drop existing restrictive admin-only policies
    - Create new policies allowing authenticated users to manage settings and documents
    - Keep public read access for both tables

  2. Security
    - All authenticated users can manage settings and documents
    - Public users can only read
*/

-- Drop existing policies for settings
DROP POLICY IF EXISTS "Admins kunnen settings updaten" ON settings;
DROP POLICY IF EXISTS "Admins kunnen settings toevoegen" ON settings;

-- Create new policies for settings
CREATE POLICY "Authenticated users kunnen settings toevoegen"
  ON settings FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users kunnen settings updaten"
  ON settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Drop existing policies for documents
DROP POLICY IF EXISTS "Admins kunnen documenten toevoegen" ON documents;
DROP POLICY IF EXISTS "Admins kunnen documenten updaten" ON documents;
DROP POLICY IF EXISTS "Admins kunnen documenten verwijderen" ON documents;

-- Create new policies for documents
CREATE POLICY "Authenticated users kunnen documenten toevoegen"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users kunnen documenten updaten"
  ON documents FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users kunnen documenten verwijderen"
  ON documents FOR DELETE
  TO authenticated
  USING (true);