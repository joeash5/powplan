# Next Steps - Getting PowPlan Running

## ✅ Completed
- [x] Database tables created
- [x] RLS policies set up
- [x] Supabase credentials configured
- [x] Realtime enabled

## Next: Test Your Setup

### 1. Verify Realtime is Enabled on Tables

Go to **Database → Replication** in Supabase and make sure these tables have replication enabled:
- ✅ `user_locations`
- ✅ `meetups`
- ✅ `rally_responses`

(Note: This is different from external replication - you need to enable replication on these specific tables for Supabase Realtime subscriptions)

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Development Server

```bash
npm start
```

Then press:
- `i` for iOS simulator
- `a` for Android emulator
- Scan QR code with Expo Go app on your phone

### 4. Test Authentication

1. Open the app
2. You should see the login screen
3. Sign up with a test email/password
4. You should be able to create a trip

### 5. Test Location Tracking

1. Create a trip
2. Grant location permissions when prompted
3. You should see your location on the map
4. Location should update in realtime

## Troubleshooting

### If you get "Supabase URL not configured":
- Make sure `.env` file exists and has correct values
- Restart Expo dev server after changing `.env`

### If location doesn't work:
- Check that location permissions are granted
- On iOS simulator, set a location in Features → Location
- Background location only works on physical devices

### If Realtime doesn't work:
- Verify tables are enabled in Database → Replication
- Check browser console for connection errors
- Make sure you're authenticated (signed in)

## What to Test

1. **Auth Flow**: Sign up → Login → Logout
2. **Trip Creation**: Create a trip with name, location, dates
3. **Map View**: See your location on map
4. **Realtime Updates**: Open app on two devices, see location updates

## Optional: Add Mapbox Token

For full map functionality, add your Mapbox token to `.env`:
```
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your-token-here
```

Get token from: https://account.mapbox.com/
