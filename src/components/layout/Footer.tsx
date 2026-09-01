import React from 'react';
import Link from 'next/link';
import { ShieldCheck, MapPin, Heart, ArrowLeftRight, Flame, HelpCircle, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0e0f14] text-slate-400 pt-16 pb-24 md:pb-14 border-t border-white/[0.08] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-14">
          
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-brand-400 flex items-center justify-center text-black font-black text-xs">
                AL
              </div>
              <span className="font-display font-extrabold text-xl text-white tracking-tight">
                Apna<span className="text-brand-400">Loop</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              The next-generation circular community marketplace for Greater Noida & Noida. Buy, barter, auction, and post needs with privacy-first verified discovery.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-brand-400 font-medium">
              <MapPin className="w-3.5 h-3.5" />
              <span>Greater Noida & Noida Launch Zone</span>
            </div>
          </div>

          {/* Quad-Commerce Modes */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4 font-mono">
              Commerce Modes
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/auctions" className="hover:text-orange-400 transition-colors flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>Live Blitz Auctions</span>
                </Link>
              </li>
              <li>
                <Link href="/exchange" className="hover:text-blue-400 transition-colors flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400" />
                  <span>Barter & Swap Hub</span>
                </Link>
              </li>
              <li>
                <Link href="/needs" className="hover:text-purple-400 transition-colors flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
                  <span>&quot;I Need&quot; Demand Board</span>
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-white transition-colors">
                  Direct Buy & Sell Marketplace
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Community */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4 font-mono">
              Trust & Safeguards
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-1.5 text-slate-400">
                <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span>Exact coordinates are obfuscated. Distance is relative.</span>
              </li>
              <li className="text-slate-400">
                Daylight meetups recommended at verified landmark spots (Knowledge Park, Pari Chowk Metro).
              </li>
              <li>
                <Link href="/admin" className="text-brand-400/90 hover:text-brand-300 font-semibold transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Trust & Safety Moderation Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Active Launch Hubs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-200 mb-4 font-mono">
              Active Hubs
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {[
                'Knowledge Park I/II/III',
                'Pari Chowk',
                'Alpha 1 & 2',
                'Beta 1 & 2',
                'GBU Campus',
                'Sector 62 (Noida)',
                'Sector 137 Expressway',
              ].map((hub) => (
                <span
                  key={hub}
                  className="px-2.5 py-1 bg-white/[0.04] border border-white/[0.08] rounded-full text-[11px] text-slate-300 hover:border-brand-400/40 transition-colors"
                >
                  {hub}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 ApnaLoop. Crafted for hyperlocal circular economy.</p>
          <div className="flex items-center gap-2">
            <span>Built for Greater Noida & Noida</span>
            <span>•</span>
            <span className="text-brand-400 font-medium">Bilingual EN / हिन्दी</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
