'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  PlusCircle,
  ShieldCheck,
  Smartphone,
  Laptop,
  BookOpen,
  Armchair,
  Bike,
  Gamepad2,
  Tv,
  Bed,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ListingCard } from '@/components/listings/ListingCard';
import { AuctionCard } from '@/components/auctions/AuctionCard';
import { ExchangeCard } from '@/components/exchange/ExchangeCard';
import { NeedCard } from '@/components/needs/NeedCard';
import { useTranslation } from '@/lib/i18n/context';
import { ListingsService } from '@/services/listings.service';
import { AuctionsService } from '@/services/auctions.service';
import { NeedsService } from '@/services/needs.service';
import { Listing, Need, Category } from '@/types/marketplace';
import { DEFAULT_LOCATION } from '@/lib/geo';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  electronics: <Smartphone className="w-5 h-5" />,
  computers: <Laptop className="w-5 h-5" />,
  books: <BookOpen className="w-5 h-5" />,
  furniture: <Armchair className="w-5 h-5" />,
  bicycles: <Bike className="w-5 h-5" />,
  gaming: <Gamepad2 className="w-5 h-5" />,
  'home-appliances': <Tv className="w-5 h-5" />,
  'hostel-essentials': <Bed className="w-5 h-5" />,
};

export default function HomePage() {
  const { language, t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [nearbyListings, setNearbyListings] = useState<Listing[]>([]);
  const [liveAuctions, setLiveAuctions] = useState<Listing[]>([]);
  const [exchangeListings, setExchangeListings] = useState<Listing[]>([]);
  const [needs, setNeeds] = useState<Need[]>([]);
  const [selectedRadiusKm, setSelectedRadiusKm] = useState<number>(5);

  useEffect(() => {
    async function loadData() {
      try {
        const [cats, allListings, aucs, nds] = await Promise.all([
          ListingsService.getCategories(),
          ListingsService.getListings({ maxDistanceKm: selectedRadiusKm }),
          AuctionsService.getLiveAuctions(),
          NeedsService.getNeeds(DEFAULT_LOCATION, selectedRadiusKm),
        ]);

        setCategories(cats);
        setNearbyListings(allListings.filter((l) => l.listing_type === 'SELL').slice(0, 4));
        setExchangeListings(allListings.filter((l) => l.listing_type === 'EXCHANGE').slice(0, 3));
        setLiveAuctions(aucs.slice(0, 2));
        setNeeds(nds.slice(0, 3));
      } catch (err) {
        console.error('Error loading home data:', err);
      }
    }
    loadData();
  }, [selectedRadiusKm]);

  return (
    <div className="space-y-14 pb-20">

      {/* Hero — plain, flat board, no glow blobs, no accented headline word */}
      <section className="pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-board-line">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-board-raised text-paper/80 text-xs font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>{t('home_location_pill')}</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-bold text-paper tracking-tight leading-[1.15]">
              {t('home_hero_title')}
            </h1>
            <p className="text-sm sm:text-base text-paper/70 leading-relaxed max-w-[60ch] mx-auto">
              {t('home_hero_subtitle')}
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 bg-board-raised rounded-2xl">
            <span className="text-xs font-medium text-paper/60 pl-2.5">{t('home_radius_label')}</span>
            {[1, 3, 5, 10, 25].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRadiusKm(r)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-colors ${
                  selectedRadiusKm === r ? 'bg-paper text-paper-ink' : 'text-paper/70 hover:bg-board-line-strong'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Link href="/listings/create">
              <Button variant="primary" size="lg">
                <PlusCircle className="w-4 h-4 mr-1.5" />
                <span>{t('home_cta_post')}</span>
              </Button>
            </Link>
            <Link href="/auctions">
              <Button variant="outline" size="lg">{t('home_cta_auctions')}</Button>
            </Link>
            <Link href="/exchange">
              <Button variant="outline" size="lg">{t('home_cta_exchange')}</Button>
            </Link>
            <Link href="/needs">
              <Button variant="outline" size="lg">{t('home_cta_needs')}</Button>
            </Link>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs text-paper/60 pt-1">
            <ShieldCheck className="w-4 h-4 text-sell shrink-0" />
            <span>{t('home_trust_line')}</span>
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-lg font-semibold text-paper">{t('home_categories_title')}</h2>
          <Link href="/search" className="text-xs font-medium text-paper/60 hover:text-paper flex items-center gap-1">
            <span>{t('view_all')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category=${cat.id}`}
              className="p-3.5 bg-board-raised rounded-xl text-center flex flex-col items-center justify-center gap-2 focus-ring"
            >
              <div className="w-10 h-10 rounded-lg bg-board text-paper/80 flex items-center justify-center">
                {CATEGORY_ICONS[cat.slug] || <Smartphone className="w-5 h-5" />}
              </div>
              <span className="text-xs font-medium text-paper/80 line-clamp-2">
                {language === 'en' ? cat.name_en : cat.name_hi}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live auctions — full-width strips, not a grid */}
      {liveAuctions.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-paper">{t('home_auctions_title')}</h2>
              <p className="text-xs text-paper/60 mt-0.5">{t('home_auctions_subtitle')}</p>
            </div>
            <Link href="/auctions" className="text-xs font-medium text-paper/60 hover:text-paper flex items-center gap-1 shrink-0">
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {liveAuctions.map((item) => (
              <AuctionCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Exchange */}
      {exchangeListings.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-paper">{t('home_exchange_title')}</h2>
              <p className="text-xs text-paper/60 mt-0.5">{t('home_exchange_subtitle')}</p>
            </div>
            <Link href="/exchange" className="text-xs font-medium text-paper/60 hover:text-paper flex items-center gap-1 shrink-0">
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exchangeListings.map((item) => (
              <ExchangeCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      {/* Needs */}
      {needs.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-paper">{t('home_needs_title')}</h2>
              <p className="text-xs text-paper/60 mt-0.5">{t('home_needs_subtitle')}</p>
            </div>
            <Link href="/needs/create">
              <Button variant="need" size="sm">{t('home_needs_cta')}</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {needs.map((n) => (
              <NeedCard key={n.id} need={n} />
            ))}
          </div>
        </section>
      )}

      {/* Nearby sell listings */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-paper">
              {t('home_nearby_title')} <span className="font-mono text-paper/60 text-sm">({selectedRadiusKm} km)</span>
            </h2>
            <p className="text-xs text-paper/60 mt-0.5">{t('home_nearby_subtitle')}</p>
          </div>
          <Link href="/search" className="text-xs font-medium text-paper/60 hover:text-paper flex items-center gap-1 shrink-0">
            <span>{t('view_all')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {nearbyListings.length === 0 ? (
          // Empty state as an invitation, not a shrug.
          <div className="bg-board-raised rounded-2xl p-8 text-center space-y-3">
            <p className="text-paper text-sm font-medium">{t('home_empty_title')}</p>
            <p className="text-paper/60 text-xs">{t('home_empty_subtitle')}</p>
            <Link href="/listings/create" className="inline-block pt-1">
              <Button variant="primary" size="sm">{t('home_empty_cta')}</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
