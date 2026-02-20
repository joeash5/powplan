import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  Image,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { useTripStore } from '@/store/tripStore';
import SnowAnimation from '@/components/ui/SnowAnimation';

export default function HomeScreen() {
  const router = useRouter();
  const { user, loading, initialized, initialize } = useAuthStore();
  const { currentTrip } = useTripStore();
  
  // Animation refs
  const logoFade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    initialize();
  }, []);

  useEffect(() => {
    if (initialized && !loading) {
      // Animate logo
      Animated.parallel([
        Animated.timing(logoFade, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Animate content
      Animated.parallel([
        Animated.timing(contentFade, {
          toValue: 1,
          duration: 600,
          delay: 300,
          useNativeDriver: true,
        }),
        Animated.timing(contentSlide, {
          toValue: 0,
          duration: 600,
          delay: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [initialized, loading]);

  useEffect(() => {
    // If user is signed in, redirect to Home tab (Upcoming Trips)
    if (initialized && !loading && user) {
      router.replace('/(tabs)/home');
    }
  }, [initialized, loading, user]);

  const handleCreateTrip = () => {
    if (user) {
      router.push('/trip/create');
    } else {
      router.push('/(auth)/login');
    }
  };

  const handleSignIn = () => {
    router.push('/(auth)/login');
  };

  // Show loading while checking auth
  if (!initialized || loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingContainer}>
          <SnowAnimation />
          <Animated.View
            style={{
              opacity: logoFade,
              transform: [{ scale: logoScale }],
            }}
          >
            <Image
              source={require('@/assets/logo.png')}
              style={styles.loadingLogo}
              resizeMode="contain"
            />
          </Animated.View>
          <Text style={styles.loadingText}>
            Keep the group together and informed on your trip, all in one place
          </Text>
          <ActivityIndicator size="large" color="#FFFFFF" style={styles.loadingSpinner} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Snow Animation */}
        <SnowAnimation />

        {/* Content */}
        <View style={styles.content}>
          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: logoFade,
                transform: [{ scale: logoScale }],
              },
            ]}
          >
            <Image
              source={require('@/assets/logo-with-title.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Tagline */}
          <Animated.View
            style={[
              styles.taglineContainer,
              {
                opacity: contentFade,
                transform: [{ translateY: contentSlide }],
              },
            ]}
          >
            <Text style={styles.taglineText}>
              Keeping the group connected on the mountain
            </Text>
          </Animated.View>

          {/* CTA Buttons */}
          <Animated.View
            style={[
              styles.buttonsContainer,
              {
                opacity: contentFade,
                transform: [{ translateY: contentSlide }],
              },
            ]}
          >
            {/* Create Trip Button */}
            <TouchableOpacity
              style={styles.createTripButton}
              onPress={handleCreateTrip}
              activeOpacity={0.8}
            >
              <Text style={styles.createTripButtonText}>Create Trip</Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <TouchableOpacity
              style={styles.exploreButton}
              onPress={handleSignIn}
              activeOpacity={0.8}
            >
              <Text style={styles.exploreButtonText}>Sign In</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1E293B', // Dark blue/indigo background
  },
  container: {
    flex: 1,
    backgroundColor: '#1E293B', // Dark blue/indigo background
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 32,
    position: 'relative',
  },
  loadingLogo: {
    width: 200,
    height: 200,
    marginBottom: 32,
  },
  loadingText: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 26,
    maxWidth: 320,
    marginBottom: 32,
    fontWeight: '400',
  },
  loadingSpinner: {
    marginTop: 16,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 100, // Space for bottom nav
  },
  logoContainer: {
    marginBottom: 4,
    alignItems: 'center',
  },
  logo: {
    width: 360,
    height: 180,
  },
  taglineContainer: {
    marginTop: -4,
    marginBottom: 48,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  taglineText: {
    fontSize: 24,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 32,
    fontWeight: '400',
    letterSpacing: -0.3,
  },
  buttonsContainer: {
    width: '100%',
    maxWidth: 400,
    gap: 16,
  },
  createTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90E2', // Primary blue
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
    ...{
      shadowColor: '#4A90E2',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
  },
  exploreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#64748B', // Much darker white/gray
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  buttonIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIconOutline: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIconText: {
    fontSize: 20,
    color: '#4A90E2',
    fontWeight: '600',
  },
  createTripButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  exploreButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '600',
    letterSpacing: -0.3,
  },
});
