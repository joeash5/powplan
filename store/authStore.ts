import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { getSession, getCurrentUser, onAuthStateChange, signOut as supabaseSignOut } from '@/lib/supabase/auth';
import { upsertCurrentUserProfile } from '@/lib/profiles';

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean;
  initialized: boolean;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => {
  // Set up auth state listener
  const unsubscribe = onAuthStateChange((session) => {
    const user = session?.user ?? null;
    set({ session, user });
    if (user) upsertCurrentUserProfile(user).catch(() => {});
  });

  return {
    session: null,
    user: null,
    loading: true,
    initialized: false,
    setSession: (session) => set({ session }),
    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),
    initialize: async () => {
      set({ loading: true });
      try {
        const session = await getSession();
        const user = session ? await getCurrentUser() : null;
        set({
          session,
          user,
          loading: false,
          initialized: true,
        });
        if (user) upsertCurrentUserProfile(user).catch(() => {});
      } catch (error) {
        console.error('Auth initialization error:', error);
        set({
          session: null,
          user: null,
          loading: false,
          initialized: true,
        });
      }
    },
    signOut: async () => {
      const { error } = await supabaseSignOut();
      if (error) {
        console.error('Sign out error:', error);
        throw error;
      }
      set({
        session: null,
        user: null,
      });
    },
    clearAuth: () => {
      set({
        session: null,
        user: null,
      });
    },
  };
});
