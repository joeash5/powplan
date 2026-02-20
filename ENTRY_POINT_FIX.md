# Fix "App entry not found" Error

This error means Metro bundler can't find or load the app entry point.

## Solution:

1. **Stop the server** (Ctrl+C)

2. **Verify entry point:**
   - `package.json` should have: `"main": "expo-router/entry"`
   - This is correct for Expo Router

3. **Clear everything and restart:**
   ```bash
   rm -rf .expo node_modules/.cache
   npx expo start --clear --reset-cache
   ```

4. **Check terminal for errors:**
   - Look for any import errors or syntax errors
   - Check if Supabase/Mapbox configs are causing issues

5. **Try minimal test:**
   - The root layout is now simplified
   - If it still fails, there might be an error in one of the screen files

## Common Causes:

- Missing environment variables (Supabase URL/key)
- Import errors in store files
- Syntax errors in app files
- Metro bundler cache corruption

## Quick Test:

Try starting with just the root layout (already simplified). If that works, the issue is in one of the screens or stores.
