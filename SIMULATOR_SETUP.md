# Fix "No iOS devices available" Error

This error means no iOS simulators are installed. Here's how to fix it:

## Option 1: Install iOS Simulator (Recommended)

1. **Open Xcode** (if not installed, get it from App Store - it's free but large ~10GB)

2. **Open Simulator:**
   - Xcode → Open Developer Tool → Simulator
   - Or: Xcode → Preferences → Components → Download iOS Simulators

3. **Download a simulator:**
   - In Simulator app: File → Open Simulator
   - Choose an iPhone model (e.g., iPhone 15 Pro)
   - It will download automatically

4. **Then try again:**
   ```bash
   npm start
   # Press 'i'
   ```

## Option 2: Use Expo Go on Your iPhone (Easier!)

Since you have the QR code visible:

1. **Make sure your iPhone and computer are on the same WiFi**

2. **Open Camera app on iPhone**

3. **Scan the QR code** shown in your terminal

4. **Tap the notification** to open in Expo Go

This avoids simulator setup entirely!

## Quick Fix for Package Versions

I've updated your package.json to fix version mismatches. Run:

```bash
npm install
```

Then restart: `npm start`

## Recommendation

**Use Expo Go on your iPhone** - it's faster and you already have the QR code. The simulator requires Xcode setup which can take time.
