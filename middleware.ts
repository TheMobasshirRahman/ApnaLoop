import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { isSupabaseConfigured } from '@/lib/supabase/client';

const PROTECTED_PREFIXES = ['/profile', '/listings/create', '/needs/create', '/admin'];

function isProtectedPath(path: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Mock-mode demo: no backend to check a session against, so let everything
  // through as before rather than locking the app out of its own fallback path.
  if (!isSupabaseConfigured()) {
    return NextResponse.next();
  }

  const { response, user, supabase } = await updateSession(request);

  if (!isProtectedPath(path)) {
    return response;
  }

  if (!user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', path + request.nextUrl.search);
    return NextResponse.redirect(loginUrl);
  }

  // /admin needs role === 'admin', not just "logged in". Checked here,
  // server-side, against the database — never inferred from anything the
  // client sends. (The admin page itself re-checks this independently as a
  // second layer in case this middleware's matcher is ever narrowed.)
  if (path === '/admin' || path.startsWith('/admin/')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Run on everything except static assets and Next internals, so the
     * session-refresh side effect stays consistent app-wide; the protected-path
     * check above is what actually scopes the auth/redirect behavior.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)',
  ],
};
