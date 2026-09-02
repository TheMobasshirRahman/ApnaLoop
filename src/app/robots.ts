import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Prefer the canonical URL. On Vercel, fall back to the deployment URL rather
  // than localhost, so a missing NEXT_PUBLIC_APP_URL can never publish
  // localhost links in a sitemap or robots.txt. localhost stays for local dev.
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/chat', '/profile'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
