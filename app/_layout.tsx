import { Stack } from 'expo-router';
// Register background location task at app startup so it exists before any screen starts it
import '@/lib/location/background';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: '#1E293B', // Dark background to match app theme
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="trip" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}
