import { useEffect } from 'react';
import { useRouter } from 'expo-router';

/**
 * Map content now lives on the Home tab. This screen redirects so any
 * deep links to /(tabs)/maps still work.
 */
export default function MapsRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/(tabs)/home');
  }, [router]);
  return null;
}
