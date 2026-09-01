'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { HelpCircle, PlusCircle, Sparkles, MapPin } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { NeedCard } from '@/components/needs/NeedCard';
import { NeedsService } from '@/services/needs.service';
import { Need } from '@/types/marketplace';
import { DEFAULT_LOCATION } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n/context';

export default function NeedsBoardPage() {
  const { t } = useTranslation();
  const [needs, setNeeds] = useState<Need[]>([]);
  const [selectedRadius, setSelectedRadius] = useState(10);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadNeeds() {
      setIsLoading(true);
      try {
        const data = await NeedsService.getNeeds(DEFAULT_LOCATION, selectedRadius);
        setNeeds(data);
      } catch (err) {
        console.error('Error loading needs:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadNeeds();
  }, [selectedRadius]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-purple-900/30 via-[#14151c] to-[#0e0f14] rounded-4xl p-8 sm:p-12 border border-purple-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold uppercase tracking-wider font-mono">
            <HelpCircle className="w-4 h-4 text-purple-400" />
            <span>Community Demand Broadcast</span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight">
            &ldquo;I Need&rdquo; <span className="gradient-text-purple">Board</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
            Can&apos;t find what you are looking for? Broadcast a request to neighbors and let people with extra items respond directly.
          </p>
        </div>

        <Link href="/needs/create" className="shrink-0 relative z-10">
          <Button className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm sm:text-base px-6 py-2.5 rounded-full shadow-lg shadow-purple-600/30">
            <PlusCircle className="w-5 h-5 mr-2" />
            <span>Post a Need Request</span>
          </Button>
        </Link>
      </div>

      {/* Radius Switcher & Grid */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-white tracking-tight">
              Community Requests ({needs.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live broadcast requests from neighbors near Greater Noida & Noida
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1 bg-[#14151b] border border-white/10 rounded-full">
            <span className="text-xs font-bold text-slate-400 pl-3 font-mono">Radius:</span>
            {[3, 5, 10, 25].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRadius(r)}
                className={`px-3 py-1 rounded-full text-xs font-bold font-mono transition-all ${
                  selectedRadius === r
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto" />
            <p className="text-xs text-slate-400 font-mono">Loading community requests...</p>
          </div>
        ) : needs.length === 0 ? (
          <div className="bg-[#14151c]/80 rounded-4xl border border-white/[0.08] p-12 text-center space-y-4 backdrop-blur-md">
            <HelpCircle className="w-12 h-12 text-purple-400/40 mx-auto" />
            <h3 className="text-base font-bold text-white">No Requests In This Radius</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Looking for something specific like books, monitor, or kettle? Broadcast your need!
            </p>
            <Link href="/needs/create" className="inline-block mt-2">
              <Button className="bg-purple-600 hover:bg-purple-500 text-white font-bold" size="sm">
                Broadcast First Need
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {needs.map((n) => (
              <NeedCard key={n.id} need={n} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
