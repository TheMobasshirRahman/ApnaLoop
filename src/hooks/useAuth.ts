'use client';

import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { MOCK_USERS } from '@/lib/mockData';
import { UserProfile } from '@/types/marketplace';

interface UseAuthResult {
  user: User | null;
  profile: UserProfile | null;
  /** Real Supabase user id when configured, else the fixed demo user id — the
   *  single place every call site should get "who is the current user" from,
   *  replacing every previously-hardcoded 'user-1'. */
  userId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** True when running on the in-memory mock services (no Supabase configured
   *  or NEXT_PUBLIC_FORCE_MOCK_MODE=true) — always "authenticated" as the demo user. */
  isMock: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

/**
 * Single source of truth for "who is logged in", replacing the hardcoded
 * 'user-1' that used to appear throughout services and components. Falls
 * back to the fixed mock demo user when Supabase isn't configured so the app
 * keeps demoing without credentials.
 */
export function useAuth(): UseAuthResult {
  const mockMode = !isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(mockMode ? MOCK_USERS['user-1'] : null);
  const [isLoading, setIsLoading] = useState(!mockMode);

  const fetchProfile = useCallback(async (userId: string) => {
    const supabase = createClient();
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data as UserProfile);
  }, []);

  useEffect(() => {
    if (mockMode) return;

    const supabase = createClient();
    let isMounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!isMounted) return;
      setUser(data.user);
      if (data.user) fetchProfile(data.user.id);
      setIsLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      isMounted = false;
      sub.subscription.unsubscribe();
    };
  }, [mockMode, fetchProfile]);

  const signOut = useCallback(async () => {
    if (mockMode) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, [mockMode]);

  const refreshProfile = useCallback(async () => {
    if (mockMode || !user) return;
    await fetchProfile(user.id);
  }, [mockMode, user, fetchProfile]);

  const userId = mockMode ? MOCK_USERS['user-1'].id : user?.id ?? null;

  return {
    user,
    profile,
    userId,
    isLoading,
    isAuthenticated: mockMode ? true : Boolean(user),
    isMock: mockMode,
    signOut,
    refreshProfile,
  };
}
