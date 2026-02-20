# Database Setup Guide

## Step 1: Run the Migration in Supabase

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
5. Paste it into the SQL Editor
6. Click **Run** (or press Cmd/Ctrl + Enter)

This will create all the necessary tables, indexes, RLS policies, and enable realtime subscriptions.

## Step 2: Get Your Supabase Keys

1. In your Supabase dashboard, go to **Settings** → **API**
2. You'll find:
   - **Project URL** - This is your `EXPO_PUBLIC_SUPABASE_URL`
   - **anon/public key** - This is your `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Step 3: Create .env File

Create a `.env` file in the root of your project (if it doesn't exist):

```bash
cp .env.example .env
```

## Step 4: Add Your Keys to .env

Open `.env` and replace the placeholder values:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your-mapbox-token-here
```

**Important:** 
- Replace `your-project-id` with your actual Supabase project ID
- Replace `your-anon-key-here` with your actual anon key from Supabase
- The Mapbox token can be added later if you don't have it yet

## Step 5: Verify Tables Were Created

In Supabase dashboard:
1. Go to **Table Editor**
2. You should see these tables:
   - `trips`
   - `trip_members`
   - `user_locations`
   - `meetups`
   - `rally_responses`

## Step 6: Verify Realtime is Enabled

1. Go to **Database** → **Replication**
2. Make sure these tables have replication enabled:
   - `user_locations`
   - `meetups`
   - `rally_responses`

If not enabled, toggle them on.

## Troubleshooting

### If migration fails:
- Make sure you're running it as a database admin
- Check that the `uuid-ossp` extension is available
- Some Supabase projects may already have RLS enabled

### If tables don't appear:
- Refresh the Table Editor
- Check the SQL Editor for any error messages
- Make sure you ran the entire migration file

### If RLS policies aren't working:
- Go to **Authentication** → **Policies** to verify they were created
- Check that RLS is enabled on each table
