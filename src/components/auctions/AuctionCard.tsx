'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Listing } from '@/types/marketplace';
import { formatPrice } from '@/utils/currency';
import { formatAuctionCountdown } from '@/utils/date';

interface AuctionCardProps {
  listing: Listing;
}

/**
 * Auction notice — a full-width departure-board strip, not a grid card.
 * It deliberately breaks the card rhythm: auctions are the one mode that's
 * genuinely time-critical, so it gets more width and the system's only
 * saturated colour. The live dot and countdown are the one place in the
 * card grammar where motion is spent.
 */
export function AuctionCard({ listing }: AuctionCardProps) {
  const auction = listing.auction;
  const [countdown, setCountdown] = useState<ReturnType<typeof formatAuctionCountdown> | null>(null);

  useEffect(() => {
    if (!auction?.end_time) return;
    setCountdown(formatAuctionCountdown(auction.end_time));
    const interval = setInterval(() => setCountdown(formatAuctionCountdown(auction.end_time)), 1000);
    return () => clearInterval(interval);
  }, [auction?.end_time]);

  if (!auction) return null;

  return (
    <Link
      href={`/auctions/${listing.id}`}
      className="flex items-center gap-3 sm:gap-4 bg-paper rounded-2xl overflow-hidden shadow-pin px-3.5 sm:px-4 py-3 focus-ring"
    >
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-departure opacity-60" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-departure" />
      </span>

      <div className="min-w-0 flex-1">
        <h4 className="text-sm font-semibold text-paper-ink truncate">{listing.title}</h4>
        <span className="text-[11px] text-paper-ink-soft">{listing.neighborhood}</span>
      </div>

      <div className="text-right shrink-0">
        <div className="font-mono text-lg font-semibold text-departure-text leading-none">
          {formatPrice(auction.current_price)}
        </div>
        <div className="font-mono text-[11px] text-paper-ink-soft mt-1">
          {countdown?.formatted ?? '—'}
        </div>
      </div>
    </Link>
  );
}
