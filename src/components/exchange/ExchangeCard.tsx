'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeftRight } from 'lucide-react';
import { Listing } from '@/types/marketplace';
import { formatDistance } from '@/lib/geo';

interface ExchangeCardProps {
  listing: Listing;
}

/**
 * Exchange notice — a two-column ledger (HAS | WANTS), not a photo card.
 * A barter proposal is bookkeeping, not a product shot, so the left column
 * carries a small photo tag and the right column is text-only by design —
 * there's nothing to photograph for something you don't own yet.
 */
export function ExchangeCard({ listing }: ExchangeCardProps) {
  const primaryImage = listing.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80';

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="block bg-paper rounded-2xl overflow-hidden shadow-pin focus-ring"
    >
      <div className="flex items-center gap-1.5 px-3.5 pt-3">
        <span className="w-2 h-2 rounded-full bg-ledger shrink-0" />
        <span className="text-[11px] font-semibold text-ledger-text">Swap proposal</span>
      </div>

      <div className="grid grid-cols-2 gap-0 mt-2">
        {/* HAS column */}
        <div className="p-3.5 pr-3">
          <span className="text-[10px] font-semibold text-paper-ink-soft uppercase">Has</span>
          <div className="flex items-center gap-2 mt-1.5">
            <div className="relative w-10 h-10 rounded-lg bg-board overflow-hidden shrink-0">
              <Image src={primaryImage} alt="" fill sizes="40px" className="object-cover" />
            </div>
            <p className="text-xs font-medium text-paper-ink line-clamp-2 leading-snug">
              {listing.has_item_description || listing.title}
            </p>
          </div>
        </div>

        {/* Dashed ledger divide */}
        <div className="relative p-3.5 pl-4 border-l border-dashed border-paper-ink/25">
          <ArrowLeftRight className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 text-ledger bg-paper rounded-full p-0.5" />
          <span className="text-[10px] font-semibold text-paper-ink-soft uppercase">Wants</span>
          <p className="text-xs font-medium text-ledger-text line-clamp-3 leading-snug mt-1.5">
            {listing.wants_item_description || 'Open to offers'}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-paper-ink/10 text-xs text-paper-ink-soft">
        <span className="truncate max-w-[55%]">{listing.neighborhood}</span>
        <span className="font-mono font-medium text-ledger-text">{formatDistance(listing.distance_km)}</span>
      </div>
    </Link>
  );
}
