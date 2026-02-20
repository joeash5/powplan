# Troubleshooting "App entry not found"

This error means the app bundle isn't loading. Here's how to debug:

## Step 1: Check Terminal for Errors

When you run `npm start`, look for:
- Import errors
- Syntax errors  
- Module resolution errors
- Any red error messages

## Step 2: Test Minimal App

The root layout is already simplified. If it still fails, try:

1. **Temporarily comment out imports in screens:**
   - Start with `app/(auth)/login.tsx`
   - Comment out store imports
   - See if app loads

## Step 3: Check Environment Variables

Make sure `.env` file exists and has:
```
EXPO_PUBLIC_SUPABASE_URL=https://jpiwmptkszxzuymwgxoi.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-key-here
```

## Step 4: Verify Entry Point

`package.json` should have:
```json
"main": "expo-router/entry"
```

This is correct for Expo Router.

## Step 5: Complete Reset

```bash
# Stop server
rm -rf .expo node_modules/.cache
npx expo start --clear --reset-cache
```

## Most Likely Issue

The error is probably in one of the screen files that loads on startup. Check:
- `app/(auth)/login.tsx` - first screen
- `app/(tabs)/map.tsx` - default tab
- Store files being imported

Look at the terminal output when starting - it will show which file is failing.
