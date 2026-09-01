import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { AdminModerationClient } from './AdminModerationClient';

// Never statically cache/prerender this route — the role check must run on
// every single request, not once at build time.
export const dynamic = 'force-dynamic';

/**
 * Server Component gate for /admin — a second, independent check beyond
 * middleware.ts (which already redirects unauthenticated/non-admin requests
 * before this ever renders). Kept here too so admin access still can't be
 * reached by rendering this route directly if middleware's matcher is ever
 * narrowed — a client-side "hide the admin button" check alone would not
 * satisfy that.
 */
export default async function AdminPage() {
  if (isSupabaseConfigured()) {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect('/login?next=/admin');
    }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();

    if (profile?.role !== 'admin') {
      redirect('/');
    }
  }

  return <AdminModerationClient />;
}
