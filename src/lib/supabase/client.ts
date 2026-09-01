import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}

/**
 * Explicit demo/mock override. Set NEXT_PUBLIC_FORCE_MOCK_MODE=true to force
 * the in-memory mock services even when real Supabase credentials are
 * present (e.g. for an offline demo). This is separate from credential
 * detection below so "no keys yet" and "deliberately staying on mock data"
 * are two distinct, explicit states rather than one inferred one.
 */
export const isMockModeForced = () => process.env.NEXT_PUBLIC_FORCE_MOCK_MODE === 'true';

export const isSupabaseConfigured = () => {
  if (isMockModeForced()) return false;
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://your-project-id.supabase.co' &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your-supabase-anon-key-here'
  );
};
