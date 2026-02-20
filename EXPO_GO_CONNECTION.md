# Fix Expo Go Connection Issues

If tapping projects in Expo Go doesn't work, the Metro server isn't running or the connection is stale.

## Solution: Start Fresh Connection

1. **Clear old entries in Expo Go:**
   - In Expo Go app → Tap "CLEAR" next to "Recently opened"
   - This removes stale connections

2. **Start Metro server:**
   ```bash
   npm run dev
   ```
   Or:
   ```bash
   npx expo start
   ```

3. **Wait for QR code** to appear in terminal

4. **In Expo Go app:**
   - The server should appear under "Development servers"
   - Tap on it to connect
   - Or scan the QR code with Camera app

## If Server Doesn't Appear:

**Check network:**
- iPhone and computer must be on same WiFi
- Or use tunnel mode:
  ```bash
  npx expo start --tunnel
  ```

## If Tapping Still Doesn't Work:

1. **Force quit Expo Go** (swipe up, close app)

2. **Restart Metro:**
   ```bash
   npm run dev
   ```

3. **Reopen Expo Go** and try again

## Alternative: Use QR Code

Instead of tapping in Expo Go:
1. Start Metro: `npm run dev`
2. Open Camera app on iPhone
3. Scan QR code from terminal
4. Tap notification to open in Expo Go

This is more reliable than tapping old entries.
