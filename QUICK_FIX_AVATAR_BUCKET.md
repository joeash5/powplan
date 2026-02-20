# Quick Fix: Create Avatars Storage Bucket

## The Error
```
StorageApiError: Bucket not found
```

This means the `avatars` storage bucket doesn't exist in your Supabase project yet.

## Solution (2 minutes)

### Step 1: Create the Bucket
1. Open your Supabase project: https://app.supabase.com
2. Click **Storage** in the left sidebar
3. Click **New bucket** button (top right)
4. Fill in:
   - **Name**: `avatars` (exactly this, lowercase)
   - **Public bucket**: ✅ Check this box
5. Click **Create bucket**

### Step 2: Set Up Permissions
1. Still in Supabase, click **SQL Editor** in the left sidebar
2. Click **New Query**
3. Copy the entire contents of `supabase/migrations/011_avatars_storage_bucket.sql`
4. Paste into the SQL editor
5. Click **Run** (or press Cmd/Ctrl + Enter)

### Step 3: Test
Try uploading an avatar in the app again. The error should be gone!

## Verify It Worked
- Go back to **Storage** → You should see the `avatars` bucket listed
- Try uploading an avatar in the app → Should work without errors

## Troubleshooting
- **Still getting "Bucket not found"**: Make sure the bucket name is exactly `avatars` (lowercase, no spaces)
- **Permission errors**: Make sure you ran the SQL policies from step 2
- **Can't see Storage tab**: Make sure you're logged into the correct Supabase project
