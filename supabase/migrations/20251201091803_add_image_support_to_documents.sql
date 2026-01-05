/*
  # Add Image Support to Documents

  1. Updates to `documents` table
    - Add `content_type` column to distinguish between PDF and image
    - Add `display_type` column to specify how to display (pdf_viewer or image)

  2. Important Notes
    - Existing documents will default to 'pdf' type
    - New documents can be either 'pdf' or 'image'
    - Display type determines frontend rendering (iframe for PDFs, img for images)
*/

-- Add content_type column to documents table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'content_type'
  ) THEN
    ALTER TABLE documents ADD COLUMN content_type text DEFAULT 'pdf';
  END IF;
END $$;

-- Add display_type column to documents table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'display_type'
  ) THEN
    ALTER TABLE documents ADD COLUMN display_type text DEFAULT 'pdf_viewer';
  END IF;
END $$;

-- Update existing records to have correct types
UPDATE documents SET content_type = 'pdf', display_type = 'pdf_viewer' WHERE content_type IS NULL;
