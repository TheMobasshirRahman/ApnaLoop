'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Flame, PlusCircle, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { AuctionCard } from '@/components/auctions/AuctionCard';
import { AuctionsService } from '@/services/auctions.service';
import { Listing } from '@/types/marketplace';
import { useTranslation } from '@/lib/i18n/context';

export default function AuctionsHubPage() {
  const { t } = useTranslation();
  const [auctions, setAuctions] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAuctions() {
      setIsLoading(true);
      try {
        const data = await AuctionsService.getLiveAuctions();
        setAuctions(data);
      } catch (err) {
        console.error('Error loading auctions:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadAuctions();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-orange-500/20 via-[#14151c] to-[#0e0f14] rounded-4xl p-8 sm:p-12 border border-orange-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-bold uppercase tracking-wider font-mono">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <span>Hyperlocal Live Blitz Auctions</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight">
            Real-Time <span className="gradient-text-orange">Bidding Floor</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Atomic live countdown auctions for verified neighbors in Greater Noida & Noida. Unbeatable prices, zero spam, and instant daylight handoffs.
          </p>
        </div>

        <Link href="/listings/create" className="shrink-0 relative z-10">
          <Button variant="accent" size="lg" className="font-bold shadow-lg shadow-orange-500/25">
            <PlusCircle className="w-5 h-5 mr-2" />
            <span>Launch an Auction</span>
          </Button>
        </Link>
      </div>

      {/* Grid of Active Auctions */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-white tracking-tight">
              Active Live Auctions ({auctions.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Atomic bid validation with real-time countdown clocks
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-brand-400 font-mono">
            <ShieldCheck className="w-4 h-4" />
            <span>Anti-Sniping Protected</span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-xs text-slate-400 font-mono">Connecting to live bidding stream...</p>
          </div>
        ) : auctions.length === 0 ? (
          <div className="bg-[#14151c]/80 rounded-4xl border border-white/[0.08] p-12 text-center space-y-4 backdrop-blur-md">
            <Flame className="w-12 h-12 text-orange-400/40 mx-auto" />
            <h3 className="text-base font-bold text-white">No Active Auctions Right Now</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Be the first neighbor to launch an auction for your unused gadgets, furniture, or books!
            </p>
            <Link href="/listings/create" className="inline-block mt-2">
              <Button variant="accent" size="sm">
                Create First Auction
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {auctions.map((item) => (
              <AuctionCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
