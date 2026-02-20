# Google Maps (iOS & Android)

The app uses **Google Maps** for the in-app map on both iOS and Android (via `react-native-maps` with `provider={PROVIDER_GOOGLE}`).

**Note:** `react-native-maps` does not ship an Expo config plugin, so it must not be added to the `plugins` array in `app.json` (that causes a PluginError).

## Android

Android uses Google Maps by default with `react-native-maps`. For production, restrict your API key to your Android app (package `com.powplan.app`) in Google Cloud Console.

## iOS: Google Maps API key (development builds)

On iOS, the system default is Apple Maps. To use Google Maps you need a **development build** (not Expo Go) and to provide the Maps SDK for iOS API key in the native project.

1. **Get an API key**
   - [Google Cloud Console](https://console.cloud.google.com/) → enable **Maps SDK for iOS** → **Credentials** → create an **API key**
   - (Recommended) Restrict the key to iOS apps and bundle ID `com.powplan.app`

2. **Add the key in the native project**
   - After running `npx expo prebuild`, add the key in the iOS project:
   - In `ios/Podfile` or via Expo’s Maps config: ensure the Google Maps API key is set (e.g. in `AppDelegate` or via an Expo config plugin that injects it).
   - Or use **EAS Build** and set the key in [Expo’s build config](https://docs.expo.dev/build-reference/variables/) / `app.config.js` if you use a custom config plugin that writes the key into the native project.

3. **Rebuild**
   - `npx expo prebuild --clean` then build, or `eas build --platform ios`

## Expo Go

In **Expo Go**, the map on iOS will show **Apple Maps** because the Google Maps native SDK and API key are not available there. Use a development build with the iOS API key configured as above to see Google Maps on iOS.
