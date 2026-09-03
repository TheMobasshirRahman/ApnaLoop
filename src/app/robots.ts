import { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/siteUrl';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/chat', '/profile'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
