import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SUPABASE_CONFIG } from '@/constants/config';

// Ensure we have valid config before creating client
const supabaseUrl = SUPABASE_CONFIG.url || '';
const supabaseKey = SUPABASE_CONFIG.anonKey || '';

if (!supabaseUrl || !supabaseKey) {
  console.warn('Supabase configuration missing. Please check your .env file.');
}

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce', // required for mobile OAuth code exchange
    },
  }
);
