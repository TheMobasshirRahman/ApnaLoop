import { MetadataRoute } from 'next';
import { ListingsService } from '@/services/listings.service';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Prefer the canonical URL. On Vercel, fall back to the deployment URL rather
  // than localhost, so a missing NEXT_PUBLIC_APP_URL can never publish
  // localhost links in a sitemap or robots.txt. localhost stays for local dev.
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'hourly', priority: 1 },
    { url: `${baseUrl}/search`, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${baseUrl}/auctions`, changeFrequency: 'hourly', priority: 0.8 },
    { url: `${baseUrl}/exchange`, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${baseUrl}/needs`, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${baseUrl}/login`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${baseUrl}/signup`, changeFrequency: 'monthly', priority: 0.3 },
  ];

  let listingRoutes: MetadataRoute.Sitemap = [];
  try {
    const listings = await ListingsService.getListings({});
    listingRoutes = listings.map((listing) => ({
      url: `${baseUrl}/listings/${listing.id}`,
      lastModified: listing.updated_at,
      changeFrequency: 'daily' as const,
      priority: 0.6,
    }));
  } catch {
    // A listings-fetch failure shouldn't take down the whole sitemap route.
  }

  return [...staticRoutes, ...listingRoutes];
}
