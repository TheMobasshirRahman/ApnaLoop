import type { Metadata } from 'next';
import { ListingsService } from '@/services/listings.service';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { ListingDetailClient } from './ListingDetailClient';

interface PageProps {
  params: { id: string };
}

async function fetchListing(id: string) {
  // Server-side fetch (SSR) so crawlers and the initial HTML response get
  // the real listing content — this route previously fetched only in a
  // useEffect after mount, which meant no-JS/crawler requests saw an empty
  // shell. Uses createServerSupabaseClient() (cookie-based, request-scoped),
  // not the browser client, since this runs in a Server Component.
  const serverClient = isSupabaseConfigured() ? createServerSupabaseClient() : undefined;
  return ListingsService.getListingById(id, undefined, serverClient);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await fetchListing(params.id);
  if (!listing) {
    return { title: 'Listing Not Found — ApnaLoop' };
  }

  const description = listing.description.slice(0, 155);
  const imageUrl = listing.images?.[0]?.image_url;

  return {
    title: `${listing.title} — ApnaLoop`,
    description,
    openGraph: {
      title: listing.title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: listing.title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const listing = await fetchListing(params.id);
  return <ListingDetailClient initialListing={listing} listingId={params.id} />;
}
