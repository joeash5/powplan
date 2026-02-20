# Fix Xcode Command Line Tools Error

The error `xcrun is not configured correctly` means Xcode command-line tools need to be reset.

## Solution:

Run this command in your terminal:

```bash
sudo xcode-select --reset
```

Then verify it worked:

```bash
xcode-select -p
```

This should show: `/Applications/Xcode.app/Contents/Developer`

## If That Doesn't Work:

1. **Install Xcode Command Line Tools:**
   ```bash
   xcode-select --install
   ```

2. **Or manually set the path:**
   ```bash
   sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
   ```

3. **Verify Xcode is installed:**
   ```bash
   xcodebuild -version
   ```

## After Fixing:

1. Restart your terminal
2. Run `npm start` again
3. Press `i` for iOS simulator

## Alternative: Use Expo Go on Device

If Xcode setup is complicated, you can use Expo Go on your iPhone:
- Scan the QR code shown in terminal
- Make sure phone and computer are on same WiFi
