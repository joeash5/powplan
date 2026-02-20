import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { exchangeCodeForSession } from '@/lib/supabase/auth';
import { useAuthStore } from '@/store/authStore';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ code?: string }>();
  const router = useRouter();
  const { setSession } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = params.code;
    if (!code) {
      setError('Missing authorization code');
      return;
    }
    (async () => {
      const { data, error: exchangeError } = await exchangeCodeForSession(code);
      if (exchangeError) {
        setError(exchangeError.message ?? 'Sign in failed');
        return;
      }
      if (data?.session) {
        setSession(data.session);
        router.replace('/(tabs)/home');
      } else {
        setError('No session returned');
      }
    })();
  }, [params.code, setSession, router]);

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <Text style={styles.link} onPress={() => router.replace('/(auth)/login')}>
          Back to sign in
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#FFFFFF" />
      <Text style={styles.text}>Completing sign in…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  text: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
  error: {
    color: '#F87171',
    textAlign: 'center',
    marginBottom: 16,
  },
  link: {
    color: '#60A5FA',
    fontSize: 16,
  },
});
