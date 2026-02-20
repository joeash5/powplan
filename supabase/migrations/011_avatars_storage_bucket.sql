-- Create storage bucket for user avatars
-- Note: This needs to be run in Supabase dashboard Storage section or via Supabase CLI
-- The bucket will be created with public access for reading avatars

-- Create the avatars bucket (if it doesn't exist)
-- This is typically done via Supabase dashboard: Storage > New bucket > name: "avatars" > Public bucket

-- Set up RLS policies for the avatars bucket
-- Users can upload their own avatar
-- Anyone can read avatars (public access)

-- Note: Run this SQL in Supabase SQL Editor after creating the bucket manually
-- Or use Supabase CLI: supabase storage create avatars --public

-- Policy: Users can upload their own avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Users can delete their own avatar
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy: Anyone can read avatars (public access)
CREATE POLICY "Public avatar access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');
