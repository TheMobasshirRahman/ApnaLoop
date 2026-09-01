'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeftRight, PlusCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ExchangeCard } from '@/components/exchange/ExchangeCard';
import { ListingsService } from '@/services/listings.service';
import { Listing } from '@/types/marketplace';
import { useTranslation } from '@/lib/i18n/context';

export default function ExchangeHubPage() {
  const { t } = useTranslation();
  const [exchangeListings, setExchangeListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadExchanges() {
      setIsLoading(true);
      try {
        const all = await ListingsService.getListings({ listingType: 'EXCHANGE' });
        setExchangeListings(all);
      } catch (err) {
        console.error('Error loading exchanges:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadExchanges();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-blue-600/20 via-[#14151c] to-[#0e0f14] rounded-4xl p-8 sm:p-12 border border-blue-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-bold uppercase tracking-wider font-mono">
            <ArrowLeftRight className="w-4 h-4 text-blue-400" />
            <span>Hyperlocal Barter & Swap</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight">
            100% Cash-Free <span className="text-blue-400">Trade Hub</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Give items you no longer use and get items you want from verified neighbors and college students. No cash, no fees.
          </p>
        </div>

        <Link href="/listings/create" className="shrink-0 relative z-10">
          <Button variant="exchange" size="lg" className="font-bold shadow-lg shadow-blue-600/25">
            <PlusCircle className="w-5 h-5 mr-2" />
            <span>Post a Swap Offer</span>
          </Button>
        </Link>
      </div>

      {/* Grid of Exchange Listings */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white tracking-tight">
              Active Barter Listings ({exchangeListings.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Matched by what owners have vs what they seek in return
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-blue-400 font-mono">
            <Sparkles className="w-4 h-4" />
            <span>Zero-Cash Trading</span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-xs text-slate-400 font-mono">Loading barter listings...</p>
          </div>
        ) : exchangeListings.length === 0 ? (
          <div className="bg-[#14151c]/80 rounded-4xl border border-white/[0.08] p-12 text-center space-y-4 backdrop-blur-md">
            <ArrowLeftRight className="w-12 h-12 text-blue-400/40 mx-auto" />
            <h3 className="text-base font-bold text-white">No Swaps Listed Yet</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Have something you want to trade? Post your HAS / WANTS offer now!
            </p>
            <Link href="/listings/create" className="inline-block mt-2">
              <Button variant="exchange" size="sm">
                Post First Swap
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exchangeListings.map((item) => (
              <ExchangeCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
