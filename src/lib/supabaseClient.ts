import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables are missing! Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file.');
}

// Fallback to avoid crashes during early compilation
export const supabase = createClient(
  supabaseUrl || 'https://lfhbnbhouoirxikfxoqx.supabase.co',
  supabaseAnonKey || 'sb_secret_placeholder'
);
