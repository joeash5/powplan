# Storage Bucket Setup for Avatars

The `avatars` storage bucket needs to be created in your Supabase project before avatar uploads will work.

## Step 1: Create the Storage Bucket

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **Storage** in the left sidebar
3. Click **New bucket**
4. Enter the bucket name: `avatars`
5. Check **Public bucket** (this allows anyone to view avatars)
6. Click **Create bucket**

## Step 2: Set Up RLS Policies

After creating the bucket, run the SQL from `supabase/migrations/011_avatars_storage_bucket.sql` in the Supabase SQL Editor:

1. Go to **SQL Editor** in the left sidebar
2. Click **New Query**
3. Copy and paste the contents of `supabase/migrations/011_avatars_storage_bucket.sql`
4. Click **Run** (or press Cmd/Ctrl + Enter)

This will set up the Row Level Security (RLS) policies that allow:
- Users to upload their own avatars
- Users to update their own avatars
- Users to delete their own avatars
- Anyone to read/view avatars (public access)

## Alternative: Using Supabase CLI

If you have Supabase CLI set up, you can create the bucket with:

```bash
supabase storage create avatars --public
```

Then run the migration SQL for the RLS policies.

## Verify Setup

After creating the bucket and running the policies, try uploading an avatar in the app. The error should be resolved.
