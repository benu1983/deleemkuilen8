/*
  # Add Multiple Images Support to Documents

  1. Changes
    - Add `order_index` column to documents table to support multiple images in sequence
    - Add `is_image` boolean column to identify image vs PDF documents
    - Add index on `order_index` for efficient ordering

  2. Notes
    - Existing documents remain unchanged (NULL order_index means single document)
    - Multiple images can now be uploaded for calendar and rules by setting order_index
    - order_index 1 = first image, 2 = second image, etc.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'order_index'
  ) THEN
    ALTER TABLE documents ADD COLUMN order_index integer;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'is_image'
  ) THEN
    ALTER TABLE documents ADD COLUMN is_image boolean DEFAULT false;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS documents_type_order_idx ON documents(type, order_index);
