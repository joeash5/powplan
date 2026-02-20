import { useRouter, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/authStore';

export default function NotFoundScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const handleGoHome = () => {
    if (user) {
      router.replace('/(tabs)/map');
    } else {
      router.replace('/(auth)/login');
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>This screen doesn't exist.</Text>
        <Button title="Go to Home" variant="primary" onPress={handleGoHome} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
});
