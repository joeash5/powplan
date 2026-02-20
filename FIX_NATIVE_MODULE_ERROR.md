# Fix PlatformConstants Native Module Error

This error occurs when native modules aren't properly linked after an SDK upgrade.

## Solution Steps:

### 1. Clear All Caches

Run these commands in your terminal:

```bash
# Stop the Expo server (Ctrl+C if running)

# Clear Expo cache
npx expo start --clear

# Or manually clear:
rm -rf .expo
rm -rf node_modules/.cache
```

### 2. Restart with Clean Cache

```bash
npm start -- --clear
```

### 3. If Still Not Working - Use Development Build

The issue might be that Expo Go on your device doesn't match SDK 54. Options:

**Option A: Use iOS Simulator** (Recommended)
- Simulator doesn't have this issue
- Run: `npm start` then press `i`

**Option B: Create Development Build**
```bash
npx expo prebuild
npx expo run:ios
```

**Option C: Downgrade to SDK 52** (if you want to use Expo Go)
- Change `expo` in package.json to `~52.0.0`
- Run `npx expo install --fix`
- Restart

### 4. Quick Fix - Try This First:

```bash
# Stop server
# Then:
npx expo start --clear --reset-cache
```

Then reload the app (shake device → Reload, or press `r` in terminal)

## Most Likely Fix:

Since you're using Expo Go on a physical device, the SDK mismatch is the issue. **Use the iOS Simulator instead** - it will work without this native module error.
