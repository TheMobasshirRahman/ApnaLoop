import type { Metadata } from 'next';
import { ListingsService } from '@/services/listings.service';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { ListingDetailClient } from '../../listings/[id]/ListingDetailClient';

interface PageProps {
  params: { id: string };
}

async function fetchListing(id: string) {
  const serverClient = isSupabaseConfigured() ? createServerSupabaseClient() : undefined;
  return ListingsService.getListingById(id, undefined, serverClient);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const listing = await fetchListing(params.id);
  if (!listing) {
    return { title: 'Auction Not Found — ApnaLoop' };
  }

  const description = listing.description.slice(0, 155);
  const imageUrl = listing.images?.[0]?.image_url;

  return {
    title: `${listing.title} — Live Auction — ApnaLoop`,
    description,
    openGraph: {
      title: listing.title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
      type: 'website',
    },
  };
}

export default async function AuctionDetailPage({ params }: PageProps) {
  const listing = await fetchListing(params.id);
  return <ListingDetailClient initialListing={listing} listingId={params.id} />;
}
