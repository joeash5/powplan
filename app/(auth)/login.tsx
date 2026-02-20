import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, Image, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { signIn, signUp, getGoogleOAuthUrl, exchangeCodeForSession, GOOGLE_OAUTH_REDIRECT_URL } from '@/lib/supabase/auth';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import SnowAnimation from '@/components/ui/SnowAnimation';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const router = useRouter();
  const { setSession } = useAuthStore();

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { url, error: oauthError } = await getGoogleOAuthUrl();
      if (oauthError || !url) {
        alert(oauthError?.message ?? 'Could not start Google sign in');
        return;
      }
      const result = await WebBrowser.openAuthSessionAsync(url, GOOGLE_OAUTH_REDIRECT_URL);
      if (result.type !== 'success' || !result.url) {
        if (result.type !== 'dismiss') {
          alert('Sign in was cancelled or failed.');
        }
        return;
      }
      const parsed = new URL(result.url);
      const code = parsed.searchParams.get('code');
      if (!code) {
        alert('Sign in failed: no authorization code received.');
        return;
      }
      const { data, error } = await exchangeCodeForSession(code);
      if (error) {
        alert(error.message ?? 'Sign in failed');
        return;
      }
      if (data?.session) {
        setSession(data.session);
        router.replace('/(tabs)/home');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign in failed';
      alert(message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleAuth = async () => {
    if (!email || !password) {
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { data, error } = await signUp(email, password);
        
        if (error) throw error;

        // Sign up might succeed but email confirmation may be required
        if (data?.session) {
          // Email confirmed, session available
          setSession(data.session);
          router.replace('/(tabs)/home');
        } else if (data?.user && !data.session) {
          // User created but email not confirmed
          alert('Account created! Please check your email to confirm your account before signing in.');
        }
      } else {
        const { data, error } = await signIn(email, password);
        
        if (error) {
          // Handle specific error cases
          if (error.message?.includes('Email not confirmed')) {
            alert('Please check your email and confirm your account before signing in.');
          } else {
            throw error;
          }
          return;
        }

        if (data?.session) {
          setSession(data.session);
          router.replace('/(tabs)/home');
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      alert(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Snow Animation */}
        <SnowAnimation />

        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Logo */}
            <View style={styles.logoContainer}>
              <Image
                source={require('@/assets/logo-with-title.png')}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>

            <Text style={styles.subtitle}>
              {isSignUp ? 'Create an account' : 'Sign in to continue'}
            </Text>

            <View style={styles.formContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#94A3B8"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#94A3B8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="password"
              />
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>
              <Button
                title="Sign in with Google"
                onPress={handleGoogleSignIn}
                loading={googleLoading}
                variant="secondary"
                style={styles.googleButton}
              />
              <Button
                title={isSignUp ? 'Sign Up' : 'Sign In'}
                onPress={handleAuth}
                loading={loading}
                disabled={!email || !password}
                style={styles.button}
              />
              <Button
                title={isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
                onPress={() => setIsSignUp(!isSignUp)}
                variant="secondary"
                size="small"
                style={[styles.switchButton, { backgroundColor: 'transparent', borderColor: '#64748B' }]}
                textStyle={{ color: '#FFFFFF' }}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1E293B', // Dark blue background matching landing page
  },
  container: {
    flex: 1,
    backgroundColor: '#1E293B',
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 360,
    height: 180,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 24,
    marginTop: 8,
    fontWeight: '400',
  },
  formContainer: {
    width: '100%',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  dividerText: {
    color: '#94A3B8',
    paddingHorizontal: 12,
    fontSize: 14,
  },
  googleButton: {
    width: '100%',
    marginBottom: 8,
  },
  input: {
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    paddingHorizontal: 20,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFFFFF',
  },
  button: {
    width: '100%',
    marginTop: 8,
  },
  switchButton: {
    width: '100%',
    marginTop: 16,
  },
});
