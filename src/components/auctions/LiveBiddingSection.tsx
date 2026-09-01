'use client';

import React, { useState, useEffect } from 'react';
import { Auction, Listing, Bid } from '@/types/marketplace';
import { Button } from '@/components/common/Button';
import { formatPrice } from '@/utils/currency';
import { formatAuctionCountdown, formatRelativeTime } from '@/utils/date';
import { AuctionsService } from '@/services/auctions.service';
import { Gavel, AlertCircle, CheckCircle2, User } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

interface LiveBiddingSectionProps {
  auction: Auction;
  listing: Listing;
  currentUserId?: string;
}

/**
 * The departure board, fully committed: this is the one panel in the system
 * that stays dark inside a paper card, because an auction is the one mode
 * that's genuinely urgent — everything else on the page is quiet paper, this
 * is the board showing through. Countdown and bid arrival are the two
 * places motion is deliberately spent.
 */
export function LiveBiddingSection({
  auction: initialAuction,
  listing,
  currentUserId
}: LiveBiddingSectionProps) {
  const [auction, setAuction] = useState<Auction>(initialAuction);
  const [countdown, setCountdown] = useState<ReturnType<typeof formatAuctionCountdown> | null>(null);
  const minValidBid = auction.bid_count === 0 ? auction.starting_price : auction.current_price + auction.min_bid_increment;
  const [bidAmount, setBidAmount] = useState<number | ''>(minValidBid);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const nextMin = auction.bid_count === 0 ? auction.starting_price : auction.current_price + auction.min_bid_increment;
    setBidAmount(nextMin);
  }, [auction.current_price, auction.bid_count, auction.starting_price, auction.min_bid_increment]);

  useEffect(() => {
    setCountdown(formatAuctionCountdown(auction.end_time));
    const interval = setInterval(() => {
      setCountdown(formatAuctionCountdown(auction.end_time));
    }, 1000);
    return () => clearInterval(interval);
  }, [auction.end_time]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`auction:${initialAuction.id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'auctions', filter: `id=eq.${initialAuction.id}` },
        (payload) => {
          const updated = payload.new as Auction;
          setAuction((prev) => ({
            ...prev,
            current_price: updated.current_price,
            bid_count: updated.bid_count,
            end_time: updated.end_time,
            winner_id: updated.winner_id,
            status: updated.status,
          }));
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bids', filter: `auction_id=eq.${initialAuction.id}` },
        async (payload) => {
          const newBid = payload.new as Bid;
          const { data: bidder } = await supabase.from('profiles').select('*').eq('id', newBid.bidder_id).maybeSingle();
          setAuction((prev) => ({
            ...prev,
            bids: prev.bids?.some((b) => b.id === newBid.id)
              ? prev.bids
              : [{ ...newBid, bidder: bidder || undefined }, ...(prev.bids || [])],
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialAuction.id]);

  const handleQuickIncrement = (increment: number) => {
    const currentVal = typeof bidAmount === 'number' ? bidAmount : minValidBid;
    setBidAmount(Math.max(minValidBid, currentVal + increment));
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!currentUserId) {
      setErrorMessage('Please sign in to place a bid.');
      return;
    }

    const numericBid = typeof bidAmount === 'number' ? bidAmount : minValidBid;

    if (numericBid < minValidBid) {
      setErrorMessage(`Bid must be at least ${formatPrice(minValidBid)}`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await AuctionsService.placeBid(auction.id, numericBid, currentUserId);
      if (res.success && res.newPrice && res.bid) {
        setAuction(prev => ({
          ...prev,
          current_price: res.newPrice!,
          bid_count: prev.bid_count + 1,
          bids: [res.bid!, ...(prev.bids || [])],
          winner_id: currentUserId,
        }));
        setSuccessMessage(`Bid placed — you're leading at ${formatPrice(res.newPrice)}.`);
      } else {
        setErrorMessage(res.error || 'That bid didn’t go through. Try again.');
      }
    } catch {
      setErrorMessage('Something went wrong placing your bid. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const isSeller = Boolean(currentUserId) && auction.seller_id === currentUserId;
  const isSignedIn = Boolean(currentUserId);

  return (
    <div className="bg-board rounded-2xl p-5 space-y-5 text-paper">

      {/* Status & countdown — the one place a live dot pulses */}
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-semibold text-departure">
          <span className="relative flex h-2 w-2">
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-departure opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-departure" />
          </span>
          Live
        </span>
        <span className="font-mono text-sm font-semibold text-paper">{countdown?.formatted ?? '—'}</span>
      </div>

      {/* Departure-board digits: the dominant visual element */}
      <div>
        <div className="text-[11px] font-medium text-paper/60 mb-1">Current bid</div>
        <div className="flex items-baseline justify-between">
          <div className="font-mono text-4xl font-semibold tracking-tight text-paper">
            {formatPrice(auction.current_price)}
          </div>
          <div className="text-xs font-mono text-paper/60">{auction.bid_count} bids</div>
        </div>
        <div className="mt-3 pt-3 border-t border-board-line flex items-center justify-between text-xs font-mono text-paper/60">
          <span>Started at {formatPrice(auction.starting_price)}</span>
          <span>+{formatPrice(auction.min_bid_increment)} minimum step</span>
        </div>
      </div>

      {(countdown ? !countdown.isEnded : true) && (
        <form onSubmit={handlePlaceBid} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-paper/70 mb-1.5">Your bid</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-paper/50 font-mono">₹</span>
              <input
                type="number"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value === '' ? '' : Number(e.target.value))}
                min={minValidBid}
                step={auction.min_bid_increment}
                disabled={isSeller || !isSignedIn || isLoading}
                placeholder={`Min ${minValidBid}`}
                className="w-full pl-9 pr-4 py-3 bg-board-raised border border-board-line-strong rounded-xl text-lg font-mono font-semibold text-paper placeholder:text-paper/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-turmeric min-h-[44px]"
              />
            </div>
            <p className="text-xs text-paper/60 mt-1.5">Minimum bid: <span className="font-mono">{formatPrice(minValidBid)}</span></p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[50, 100, 250, 500].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => handleQuickIncrement(inc)}
                disabled={isSeller || !isSignedIn || isLoading}
                className="px-3 py-2 text-xs font-mono font-medium bg-board-raised hover:bg-board-line-strong border border-board-line rounded-lg min-h-[36px] focus-ring"
              >
                +{formatPrice(inc)}
              </button>
            ))}
          </div>

          {errorMessage && (
            <div className="p-3 bg-departure/15 text-departure text-xs font-medium rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-sell/15 text-sell text-xs font-medium rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {isSeller ? (
            <div className="p-3 bg-board-raised text-paper/60 text-xs text-center rounded-xl">
              You can&apos;t bid on your own listing.
            </div>
          ) : !isSignedIn ? (
            <Button
              type="button"
              variant="accent"
              size="lg"
              className="w-full"
              onClick={() => (window.location.href = `/login?next=/listings/${listing.id}`)}
            >
              <Gavel className="w-4 h-4 mr-2" />
              <span>Sign in to bid</span>
            </Button>
          ) : (
            <Button type="submit" variant="accent" size="lg" className="w-full" isLoading={isLoading}>
              <Gavel className="w-4 h-4 mr-2" />
              <span>Bid {formatPrice(typeof bidAmount === 'number' ? bidAmount : minValidBid)}</span>
            </Button>
          )}
        </form>
      )}

      {/* Bid ticker */}
      <div className="pt-3 border-t border-board-line">
        <h4 className="text-xs font-medium text-paper/60 mb-2.5">Recent bids</h4>
        {(!auction.bids || auction.bids.length === 0) ? (
          <p className="text-xs text-paper/50 text-center py-3">No bids yet — be the first.</p>
        ) : (
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {auction.bids.map((bid, idx) => (
              <div
                key={bid.id}
                className={`px-3 py-2 rounded-lg flex items-center justify-between text-xs ${
                  idx === 0 ? 'bg-departure/15 text-paper' : 'bg-board-raised/60 text-paper/70'
                }`}
              >
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-medium">{bid.bidder?.full_name || 'Neighbour'}</span>
                  <span className="font-mono text-paper/50">{formatRelativeTime(bid.created_at)}</span>
                </div>
                <span className="font-mono font-semibold">{formatPrice(bid.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
