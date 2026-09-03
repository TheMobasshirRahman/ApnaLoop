/**
 * Canonical public origin for this deployment, used to build absolute URLs in
 * the sitemap and robots.txt.
 *
 * Resolution order:
 *   1. NEXT_PUBLIC_APP_URL  — the canonical domain, set per environment.
 *   2. VERCEL_URL           — injected by Vercel. A per-deployment hostname, so
 *                             it is only a backstop: it changes on every deploy
 *                             and should not be indexed. It exists so a missing
 *                             NEXT_PUBLIC_APP_URL can never publish localhost.
 *   3. localhost            — local development only.
 *
 * The value is normalised because it comes from a dashboard text field that
 * people paste into: a stray tab or newline pasted alongside the URL was
 * emitted verbatim inside <loc> in the live sitemap, which strict sitemap
 * parsers reject. A trailing slash would produce `https://host//search`.
 */
export function getBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

  // Strip surrounding whitespace (including tabs/newlines from a paste), then
  // any trailing slashes, so callers can safely append `/path`.
  return raw.trim().replace(/\/+$/, '');
}
