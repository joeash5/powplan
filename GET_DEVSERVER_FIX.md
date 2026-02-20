# Fix getDevServer Error

The `getDevServer is not a function` error happened because `expo prebuild` created a development build setup, but you're using Expo Go.

## Solution: Use Expo Go (Not Development Build)

I've removed the `ios` and `android` folders and reset your scripts. Now:

1. **Stop the server** (Ctrl+C)

2. **Start with Expo Go:**
   ```bash
   npm start
   ```

3. **Use iOS Simulator** (recommended - no cache issues):
   - Press `i` when prompted
   - Simulator doesn't have native module cache problems

4. **Or use Expo Go on your device:**
   - Scan QR code
   - Make sure Expo Go is updated to latest version

## Why This Happened

When you ran `expo prebuild`, it created native iOS/Android projects for a development build. Development builds need `expo-dev-client`, but you're using Expo Go, which doesn't need prebuild.

## Going Forward

- **For development:** Use `expo start` with Expo Go (simulator or device)
- **For production:** Use `expo prebuild` + `expo run:ios` when you're ready to build

Try `npm start` now and use the simulator - it should work!
