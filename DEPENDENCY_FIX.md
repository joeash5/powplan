# Fixing Duplicate Dependencies

expo-doctor found duplicate `expo-constants` versions which can cause getDevServer errors.

## What I'm Doing:

1. **Removing node_modules and package-lock.json** - Forces clean reinstall
2. **Reinstalling all dependencies** - Ensures no duplicates
3. **Fixing .gitignore** - Added .expo/ to ignore list

## After This Completes:

1. **Run expo-doctor again:**
   ```bash
   npx expo-doctor
   ```
   Should show no duplicate dependencies.

2. **Start server:**
   ```bash
   npx expo start --tunnel
   ```

3. **Connect from Expo Go**

## Why Duplicates Cause getDevServer Error

When `expo-constants` has multiple versions:
- Metro bundler gets confused about which version to use
- `getDevServer` might resolve to wrong version (Object instead of function)
- Module resolution fails

Clean reinstall should fix this.
