DROP POLICY "gallery objects public read" ON storage.objects;

CREATE POLICY "gallery objects owner read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'gallery'
  AND owner_id = (SELECT auth.uid()::text)
);