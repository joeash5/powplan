# Root Cause Found: Missing expo-constants

## The Problem

`expo-router` requires `expo-constants` as a peer dependency, but it wasn't installed. This causes:
- `getDevServer` to not be found properly
- Module resolution failures
- Runtime errors

## The Fix

I've added `expo-constants` to package.json and installing it now.

## After Installation:

1. **Verify it's fixed:**
   ```bash
   npx expo-doctor
   ```
   Should show no missing peer dependencies.

2. **Clear cache:**
   ```bash
   rm -rf .expo node_modules/.cache .metro
   ```

3. **Start server:**
   ```bash
   npx expo start --tunnel
   ```

4. **Connect from Expo Go**

## Why This Was The Issue

`expo-router` uses `expo-constants` to:
- Get app configuration
- Access `getDevServer` function
- Initialize routing properly

Without it, `getDevServer` resolves incorrectly (Object instead of function).

This should fix the error!
