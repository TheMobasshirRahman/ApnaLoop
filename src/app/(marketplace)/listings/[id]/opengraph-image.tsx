import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'ApnaLoop Listing';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

interface ListingOgData {
  title: string;
  neighborhood: string;
  price: number;
  listing_type: 'SELL' | 'EXCHANGE' | 'AUCTION';
}

// Plain REST fetch with the anon key rather than the app's Supabase client —
// this file runs on the Edge runtime, which has no `document`/`window`, and
// the browser-oriented client isn't guaranteed to construct cleanly there.
// This route only needs three public, non-sensitive columns.
async function fetchListingForOg(id: string): Promise<ListingOgData | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url === 'https://your-project-id.supabase.co') return null;

  try {
    const res = await fetch(`${url}/rest/v1/listings?id=eq.${id}&select=title,neighborhood,price,listing_type`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as ListingOgData[];
    return rows?.[0] || null;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: { id: string } }) {
  const listing = await fetchListingForOg(params.id);

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          backgroundColor: '#0a0b0e',
          color: 'white',
          padding: 80,
        }}
      >
        <div style={{ fontSize: 28, color: '#a2e701', fontWeight: 700, marginBottom: 24, display: 'flex' }}>
          ApnaLoop
        </div>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.2, display: 'flex' }}>
          {listing?.title || 'Hyperlocal Circular Marketplace'}
        </div>
        <div style={{ fontSize: 30, color: '#94a3b8', marginTop: 24, display: 'flex' }}>
          {listing?.neighborhood || 'Greater Noida & Noida'}
        </div>
      </div>
    ),
    { ...size }
  );
}
