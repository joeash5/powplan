# PowPlan Setup Guide

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- Supabase account
- Mapbox account

## Initial Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
- `EXPO_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon key
- `EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN`: Your Mapbox access token

3. **Set up Supabase:**
```bash
npx supabase init
npx supabase db push
```

This will create all the necessary tables and RLS policies.

4. **Configure Mapbox (required for maps and location search):**
- Sign in at [Mapbox](https://account.mapbox.com/).
- Open **Access tokens** and copy your **Default public token** (or create a new public token).
- In your project `.env` file, set:
  ```bash
  EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.eyJ1IjoieW91ci11c2VybmFtZSI...
  ```
  Replace the placeholder `your-mapbox-token-here` with your real token (starts with `pk.`).
- Restart the Expo dev server after changing `.env` so the new value is picked up.
- The same token is used for the map and for geocoding (location search when creating a trip).

5. **Create placeholder assets:**
You'll need to create these image files in the `assets/` directory:
- `icon.png` (1024x1024)
- `splash.png` (1242x2436)
- `adaptive-icon.png` (1024x1024)
- `favicon.png` (48x48)
- `notification-icon.png` (96x96)

You can use Expo's asset generator or create them manually.

## Running the App

1. **Start the development server:**
```bash
npm start
```

2. **Run on iOS:**
```bash
npm run ios
```

3. **Run on Android:**
```bash
npm run android
```

## Project Structure

- `app/` - Expo Router screens and navigation
- `components/` - Reusable React components
- `lib/` - Utilities and services
- `store/` - Zustand state management
- `hooks/` - Custom React hooks
- `types/` - TypeScript type definitions
- `constants/` - App constants
- `supabase/migrations/` - Database migrations

## Key Features Implemented

✅ Trip management (create, join, view)
✅ Live location tracking (battery-efficient)
✅ Background location tracking
✅ Realtime location updates via Supabase
✅ Map integration with Mapbox
✅ Meetup tools (pins, rallies, scheduled)
✅ Authentication flow
✅ Permission handling

## Next Steps

1. Set up Supabase project and run migrations
2. Configure Mapbox API key
3. Create app assets (icons, splash screens)
4. Test on physical device (background location requires real device)
5. Implement deep linking for trip invites
6. Add push notifications for rallies
7. Polish UI/UX for outdoor visibility

## Notes

- Background location tracking only works on physical devices
- Mapbox requires a valid access token
- Supabase RLS policies ensure users can only access their trip data
- Location updates are optimized for battery efficiency
