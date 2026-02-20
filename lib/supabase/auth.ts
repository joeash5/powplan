import { supabase } from './client';
import { Session, User } from '@supabase/supabase-js';

/**
 * Get current session
 */
export async function getSession(): Promise<Session | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/**
 * Sign in with email and password
 */
export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

/**
 * Sign up with email and password
 */
export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
}

/**
 * Sign out
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (session: Session | null) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
}

export const GOOGLE_OAUTH_REDIRECT_URL = 'powplan://auth/callback';

/**
 * Start Google OAuth flow. Returns the URL to open in a browser.
 * Caller should open this URL, then when redirect returns with ?code=..., call exchangeCodeForSession(code).
 */
export async function getGoogleOAuthUrl(): Promise<{ url: string; error: Error | null }> {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: GOOGLE_OAUTH_REDIRECT_URL,
      skipBrowserRedirect: true,
    },
  });
  if (error) return { url: '', error };
  return { url: data?.url ?? '', error: null };
}

/**
 * Exchange an OAuth authorization code (from redirect URL) for a session.
 */
export async function exchangeCodeForSession(code: string) {
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  return { data, error };
}
