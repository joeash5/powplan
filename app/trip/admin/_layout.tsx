import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

function HeaderBackButton() {
  const router = useRouter();
  return (
    <TouchableOpacity onPress={() => router.back()} style={styles.backButton} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
      <Text style={styles.backLabel}>← Back</Text>
    </TouchableOpacity>
  );
}

export default function TripAdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerLeft: () => <HeaderBackButton />,
        headerStyle: { backgroundColor: '#1E293B' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '600', fontSize: 18 },
      }}
    >
      <Stack.Screen name="members" options={{ title: 'Members' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginLeft: 8,
    paddingVertical: 8,
    paddingRight: 12,
  },
  backLabel: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '500',
  },
});
