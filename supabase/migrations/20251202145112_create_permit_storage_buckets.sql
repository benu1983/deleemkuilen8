/*
  # Create Storage Buckets for Permits

  1. New Buckets
    - `permit-pdfs` - For storing PDF versions of permits
    - `permit-images` - For storing SVG image versions of permits

  2. Security
    - Both buckets are public for easy access
    - Files can only be uploaded by authenticated service
*/

INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('permit-pdfs', 'permit-pdfs', true),
  ('permit-images', 'permit-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for permit PDFs"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'permit-pdfs');

CREATE POLICY "Service role upload for permit PDFs"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'permit-pdfs');

CREATE POLICY "Service role update for permit PDFs"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'permit-pdfs');

CREATE POLICY "Public read access for permit images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'permit-images');

CREATE POLICY "Service role upload for permit images"
ON storage.objects FOR INSERT
TO service_role
WITH CHECK (bucket_id = 'permit-images');

CREATE POLICY "Service role update for permit images"
ON storage.objects FOR UPDATE
TO service_role
USING (bucket_id = 'permit-images');