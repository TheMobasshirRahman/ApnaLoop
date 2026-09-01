'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart } from 'lucide-react';
import { Listing } from '@/types/marketplace';
import { formatPrice } from '@/utils/currency';
import { formatDistance } from '@/lib/geo';
import { ListingsService } from '@/services/listings.service';

interface ListingCardProps {
  listing: Listing;
}

const CONDITION_LABEL: Record<string, string> = {
  NEW: 'Brand new',
  LIKE_NEW: 'Like new',
  USED_GOOD: 'Gently used',
  USED_FAIR: 'Fair condition',
  REFURBISHED: 'Refurbished',
};

/**
 * Sell notice — the "for sale" grammar: photo-forward, price as a corner tag,
 * a single green pin marking it as a cash sale. This is deliberately the
 * only mode-card that leads with a photo; Exchange, Auction, and Need each
 * have their own shape (see ExchangeCard, AuctionCard, NeedCard).
 */
export function ListingCard({ listing }: ListingCardProps) {
  const [isFavorited, setIsFavorited] = useState(listing.is_favorited || false);
  const primaryImage = listing.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80';

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const previous = isFavorited;
    setIsFavorited(!previous);
    try {
      await ListingsService.toggleFavorite(listing.id);
    } catch {
      setIsFavorited(previous);
    }
  };

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col bg-paper rounded-2xl overflow-hidden shadow-pin focus-ring"
    >
      <div className="relative aspect-[4/3] w-full bg-board overflow-hidden">
        <Image
          src={primaryImage}
          alt={listing.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />

        {/* Pin: a single dot, not a tracked-out label */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-paper/95 px-2 py-1 rounded-md">
          <span className="w-2 h-2 rounded-full bg-sell shrink-0" />
          <span className="text-[11px] font-semibold text-paper-ink">For sale</span>
        </div>

        <button
          type="button"
          onClick={handleFavoriteClick}
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-board/70 text-paper hover:text-departure transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
          aria-label="Save to favourites"
        >
          <Heart className={`w-4 h-4 ${isFavorited ? 'fill-departure text-departure' : ''}`} />
        </button>
      </div>

      <div className="p-3.5 flex flex-col gap-2">
        <h4 className="text-sm font-semibold text-paper-ink line-clamp-2 leading-snug">
          {listing.title}
        </h4>

        <div className="flex items-center justify-between text-xs text-paper-ink-soft">
          <span className="truncate max-w-[45%]">{listing.neighborhood}</span>
          <span className="font-mono font-medium text-sell-text">{formatDistance(listing.distance_km)}</span>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-paper-ink/10">
          <span className="font-mono text-lg font-semibold text-paper-ink">{formatPrice(listing.price)}</span>
          <span className="text-[11px] text-paper-ink-soft">{CONDITION_LABEL[listing.condition] || listing.condition}</span>
        </div>
      </div>
    </Link>
  );
}
