import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Refreshes the Supabase session cookie on every matched request (Next 14
 * middleware runs before rendering, so this is the one place a stale/expiring
 * auth cookie gets rotated before a Server Component ever reads it) and
 * returns the resolved user + a Supabase client scoped to this request/response
 * pair so callers (middleware.ts) can run further authorization queries
 * without creating a second client.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        request.cookies.set({ name, value });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        request.cookies.set({ name, value: '' });
        response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set({ name, value: '', ...options, maxAge: 0 });
      },
    },
  });

  // IMPORTANT: getUser() (not getSession()) — it revalidates the token against
  // Supabase Auth rather than trusting the cookie payload, which is what
  // actually makes this check server-enforced instead of client-spoofable.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { response, user, supabase };
}
