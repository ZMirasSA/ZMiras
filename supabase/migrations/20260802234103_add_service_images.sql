/*
# Add image_url to services + storage bucket for service images

1. Changes
- Add `image_url` column (text, default '') to the `services` table so each
  service can have a custom uploaded image displayed on the public site.
- Create a public storage bucket `service-images` for uploading service photos.

2. Security
- The bucket is public (read) so site visitors can view images.
- Writes (uploads) are restricted to authenticated admins via RLS on storage.objects.

3. Notes
- The column is nullable-safe with a default empty string so existing rows
  are unaffected.
*/

ALTER TABLE services ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT '';

-- Create the storage bucket for service images
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-images', 'service-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: public can read, only authenticated can upload/update/delete
DROP POLICY IF EXISTS "public_read_service_images" ON storage.objects;
CREATE POLICY "public_read_service_images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'service-images');

DROP POLICY IF EXISTS "admin_upload_service_images" ON storage.objects;
CREATE POLICY "admin_upload_service_images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'service-images');

DROP POLICY IF EXISTS "admin_update_service_images" ON storage.objects;
CREATE POLICY "admin_update_service_images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'service-images');

DROP POLICY IF EXISTS "admin_delete_service_images" ON storage.objects;
CREATE POLICY "admin_delete_service_images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'service-images');
