/*
# Add project_url to portfolio + affiliate_url to services + fix storage RLS

1. Changes
- Add `project_url` (text) to portfolio items so each project can link to a
  live external site.
- Add `affiliate_url` (text) to services so each service can link to an
  affiliate / external purchase page.
- Recreate storage RLS policies cleanly to ensure uploads work.
*/

ALTER TABLE portfolio ADD COLUMN IF NOT EXISTS project_url text NOT NULL DEFAULT '';
ALTER TABLE services ADD COLUMN IF NOT EXISTS affiliate_url text NOT NULL DEFAULT '';

-- Ensure storage bucket exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-images', 'service-images', true)
ON CONFLICT (id) DO NOTHING;

-- Clean up any existing policies and recreate them
DROP POLICY IF EXISTS "public_read_service_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_upload_service_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_update_service_images" ON storage.objects;
DROP POLICY IF EXISTS "admin_delete_service_images" ON storage.objects;

-- Public read (anon + authenticated)
CREATE POLICY "public_read_service_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'service-images');

-- Authenticated can insert
CREATE POLICY "admin_upload_service_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'service-images');

-- Authenticated can update
CREATE POLICY "admin_update_service_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'service-images')
  WITH CHECK (bucket_id = 'service-images');

-- Authenticated can delete
CREATE POLICY "admin_delete_service_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'service-images');
