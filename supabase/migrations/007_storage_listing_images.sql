-- ==============================================================================
-- 007_storage_listing_images.sql
-- Supabase Storage bucket for real listing image uploads.
--
-- Bucket is private (public = false): reads go through signed URLs generated
-- server/client-side after a normal SELECT-permitted request, per the product
-- requirement to serve listing images via signed URLs rather than a public
-- bucket. Objects are path-scoped as "<seller_uuid>/<listing_id>/<filename>"
-- so ownership can be checked with storage.foldername(name).
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'listing-images',
    'listing-images',
    false,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public marketplace browsing needs image reads to work for any visitor
-- (including logged-out), so SELECT (the prerequisite for createSignedUrl)
-- is open to everyone; the bucket itself stays private/unlisted and every
-- actual image URL handed to the browser is still a signed, expiring URL.
DROP POLICY IF EXISTS "Listing images are readable for signed URLs" ON storage.objects;
CREATE POLICY "Listing images are readable for signed URLs"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'listing-images');

DROP POLICY IF EXISTS "Owners can upload their listing images" ON storage.objects;
CREATE POLICY "Owners can upload their listing images"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'listing-images'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Owners can replace their listing images" ON storage.objects;
CREATE POLICY "Owners can replace their listing images"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'listing-images'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Owners can delete their listing images" ON storage.objects;
CREATE POLICY "Owners can delete their listing images"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'listing-images'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );
