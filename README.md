# PowPlan

A mobile-first group coordination app for ski & snowboard trips (and other group activities).

## Features

- **Trip Management**: Create and join trips with friends
- **Live Location Sharing**: Real-time location updates during trip dates
- **Meetup Tools**: Drop pins, send rally notifications, schedule meet times
- **Battery Efficient**: Optimized location tracking for outdoor use

## Tech Stack

- **Expo** (React Native)
- **TypeScript**
- **Expo Router** (file-based routing)
- **Zustand** (state management)
- **Supabase** (backend: auth, database, realtime)
- **Mapbox** (maps)
- **Expo Location** (GPS tracking)
- **Expo Notifications** (push notifications)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your Supabase and Mapbox credentials
```

3. Set up Supabase:
```bash
npx supabase init
npx supabase db push
```

4. Start the development server:
```bash
npm start
```

## Project Structure

- `app/` - Expo Router screens
- `components/` - React components
- `lib/` - Utilities and services
- `store/` - Zustand state stores
- `hooks/` - Custom React hooks
- `types/` - TypeScript type definitions
- `constants/` - App constants and configuration
- `supabase/migrations/` - Database migrations

## Development

This app is mobile-first and designed for outdoor use:
- Large, touch-friendly buttons
- Bright colors for outdoor visibility
- Battery-efficient location tracking
- Minimal typing required

## License

Private
