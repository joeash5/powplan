# Mapbox Fallback UI Fix

## What Was Fixed

**Problem:** Mapbox requires native code that isn't available in Expo Go, causing the app to crash when trying to render the map.

**Solution:** Added graceful fallback UI that:
- Detects if Mapbox is available (using try-catch around require)
- Shows a helpful fallback screen if Mapbox isn't available
- Still displays location information and member count
- Allows the app to continue working without crashing

## What You'll See Now

### In Expo Go (Current):
- ✅ App loads without crashing
- ✅ Shows "Map Preview" fallback screen
- ✅ Displays your current location coordinates
- ✅ Shows member count if others are in the trip
- ✅ Location tracking still works in the background

### In Development Build (After EAS Build):
- ✅ Full Mapbox map with markers
- ✅ Real-time location updates on map
- ✅ All map features working

## How It Works

The `LiveMap` component now:
1. Tries to load Mapbox using `require()` (not `import`)
2. If Mapbox fails to load (Expo Go), shows fallback UI
3. If Mapbox loads successfully (dev build), shows full map

## Next Steps

To get the full map working:

1. **Create a development build** (see `MAPBOX_DEVELOPMENT_BUILD.md`):
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   eas build --profile development --platform ios
   ```

2. **Install the build** on your iPhone

3. **Connect to dev server** - the map will work!

## Files Changed

- ✅ `components/map/LiveMap.tsx` - Added fallback UI and conditional Mapbox loading

The app should now work smoothly in Expo Go while you develop other features! 🎉
