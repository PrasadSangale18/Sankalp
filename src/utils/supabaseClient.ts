import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const hasSupabase = !!(supabaseUrl && supabaseAnonKey);

export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : (null as any); // Gracefully bypassed in Local-First mode; unit tests may mock this module

export async function signOutSession(scope: 'local' | 'global' = 'local'): Promise<void> {
  if (!hasSupabase || !supabase?.auth?.signOut) return;
  await supabase.auth.signOut({ scope });
}
