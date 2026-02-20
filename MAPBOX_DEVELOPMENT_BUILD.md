# Mapbox Development Build Setup

## The Problem

`@rnmapbox/maps` requires native code that isn't included in Expo Go. You need to create a **development build** to use Mapbox.

## Solution Options

You have two options:

### Option 1: EAS Build (Recommended - Easier)

EAS Build creates the native app in the cloud. No Xcode/Android Studio needed.

#### Setup:

1. **Install EAS CLI:**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo:**
   ```bash
   eas login
   ```

3. **Configure EAS:**
   ```bash
   eas build:configure
   ```

4. **Get your Mapbox Download Token:**
   - Go to https://account.mapbox.com/access-tokens/
   - Create a new token with "DOWNLOADS:READ" scope
   - Copy the token

5. **Update app.json:**
   - Replace `YOUR_MAPBOX_DOWNLOAD_TOKEN` in `app.json` with your actual token
   - Also add it to your `.env` file (optional but recommended)

6. **Build for iOS (Development):**
   ```bash
   eas build --profile development --platform ios
   ```

7. **Install on your iPhone:**
   - EAS will provide a QR code or link
   - Scan it on your iPhone to install the development build
   - Or use TestFlight if you set up App Store Connect

8. **Start dev server:**
   ```bash
   npm run dev
   ```

9. **Connect from your development build:**
   - Open the development build app on your iPhone
   - Scan the QR code from `npm run dev`
   - The app should load with Mapbox working!

#### Benefits:
- ✅ No Xcode/Android Studio needed
- ✅ Works on any Mac/PC
- ✅ Can build for physical devices easily
- ✅ Free tier available

---

### Option 2: Local Development Build (More Control)

Build locally using Xcode/Android Studio.

#### Prerequisites:
- Xcode (for iOS) - **You already have this**
- CocoaPods installed: `sudo gem install cocoapods`

#### Setup:

1. **Get your Mapbox Download Token:**
   - Go to https://account.mapbox.com/access-tokens/
   - Create a new token with "DOWNLOADS:READ" scope
   - Copy the token

2. **Update app.json:**
   - Replace `YOUR_MAPBOX_DOWNLOAD_TOKEN` in `app.json` with your actual token

3. **Generate native projects:**
   ```bash
   npx expo prebuild --clean
   ```

4. **Install iOS dependencies:**
   ```bash
   cd ios
   pod install
   cd ..
   ```

5. **Build and run:**
   ```bash
   npx expo run:ios
   ```

   This will:
   - Build the native app
   - Install it on your connected iPhone or simulator
   - Start the Metro bundler

#### Benefits:
- ✅ Faster iteration (no cloud build wait)
- ✅ Full control over native code
- ✅ Can debug native code

---

## Quick Start (EAS Build - Recommended)

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configure
eas build:configure

# 4. Update app.json with your Mapbox download token

# 5. Build for iOS
eas build --profile development --platform ios

# 6. Install the build on your iPhone (QR code provided)

# 7. Start dev server
npm run dev

# 8. Open the dev build app and scan QR code
```

## Important Notes

1. **Mapbox Download Token vs Access Token:**
   - **Download Token**: Used by the build process to download Mapbox SDKs (needs "DOWNLOADS:READ" scope)
   - **Access Token**: Used at runtime for map tiles (your `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN`)

2. **Development vs Production Builds:**
   - Development builds: Include dev tools, can connect to Metro bundler
   - Production builds: Optimized, no dev tools

3. **After Building:**
   - The development build replaces Expo Go
   - You'll use the dev build app instead of Expo Go
   - It can still connect to your Metro bundler for hot reload

## Troubleshooting

**"Mapbox download token not found":**
- Make sure you added the token to `app.json` plugins section
- Token must have "DOWNLOADS:READ" scope

**"Native code not available" after build:**
- Make sure you're using the development build app, not Expo Go
- Rebuild if you added Mapbox after initial build

**Build fails:**
- Check that your Mapbox download token is valid
- Ensure you have the correct Expo SDK version
- Try `eas build --clear-cache`

## Next Steps

Once you have a development build:
1. Test the map functionality
2. Verify location tracking works
3. Test background location (requires physical device)
4. Continue developing with hot reload!
