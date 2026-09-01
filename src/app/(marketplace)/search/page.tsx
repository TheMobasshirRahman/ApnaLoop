'use client';

import React, { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { ListingCard } from '@/components/listings/ListingCard';
import { ExchangeCard } from '@/components/exchange/ExchangeCard';
import { AuctionCard } from '@/components/auctions/AuctionCard';
import { ListingFilters } from '@/components/listings/ListingFilters';
import { ListingsService, ListingFilterOptions } from '@/services/listings.service';
import { Listing, Category } from '@/types/marketplace';
import { Search, SlidersHorizontal, PackageOpen, X, Check } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';

/** Reads every filter field from the current URL so a reload/shared link
 *  reproduces the same result set — not just `q`/`category` as before. */
function filtersFromSearchParams(searchParams: URLSearchParams): ListingFilterOptions {
  const maxDistanceKm = searchParams.get('radius');
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  return {
    searchQuery: searchParams.get('q') || undefined,
    categoryId: searchParams.get('category') || undefined,
    listingType: (searchParams.get('type') as ListingFilterOptions['listingType']) || 'ALL',
    sortBy: (searchParams.get('sort') as ListingFilterOptions['sortBy']) || 'newest',
    maxDistanceKm: maxDistanceKm ? Number(maxDistanceKm) : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    condition: searchParams.get('condition') || undefined,
  };
}

function filtersToSearchParams(filters: ListingFilterOptions): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.searchQuery) params.set('q', filters.searchQuery);
  if (filters.categoryId) params.set('category', filters.categoryId);
  if (filters.listingType && filters.listingType !== 'ALL') params.set('type', filters.listingType);
  if (filters.sortBy && filters.sortBy !== 'newest') params.set('sort', filters.sortBy);
  if (filters.maxDistanceKm) params.set('radius', String(filters.maxDistanceKm));
  if (filters.minPrice) params.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice));
  if (filters.condition) params.set('condition', filters.condition);
  return params;
}

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();
  const { userId } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [filters, setFiltersState] = useState<ListingFilterOptions>(() => filtersFromSearchParams(searchParams));
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  // Any filter change updates both the in-memory state and the URL, so a
  // reload or a shared link reproduces the same result set.
  const setFilters = useCallback(
    (next: ListingFilterOptions) => {
      setFiltersState(next);
      const params = filtersToSearchParams(next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname]
  );

  // Back/forward navigation or an externally-changed URL (e.g. a category
  // tile link) re-syncs local state from the URL.
  useEffect(() => {
    setFiltersState(filtersFromSearchParams(searchParams));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [cats, results] = await Promise.all([
          ListingsService.getCategories(),
          ListingsService.getListings({ ...filters, viewerId: userId || undefined }),
        ]);
        setCategories(cats);
        setListings(results);
      } catch (err) {
        console.error('Error fetching search results:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [filters, userId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Top Search Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {filters.searchQuery ? (
              <span>Results for &ldquo;<span className="gradient-text-lime">{filters.searchQuery}</span>&rdquo;</span>
            ) : (
              <span>Browse <span className="gradient-text-lime">Marketplace</span></span>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 font-mono">
            Found <span className="font-bold text-brand-400">{listings.length}</span> neighborhood items
          </p>
        </div>

        {/* Mobile Filter Toggle Button */}
        <div className="lg:hidden">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
            className="w-full flex items-center justify-center gap-2 font-bold"
          >
            <SlidersHorizontal className="w-4 h-4 text-brand-400" />
            <span>Filters ({filters.maxDistanceKm ? `${filters.maxDistanceKm}km` : 'All'})</span>
          </Button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Filter Sidebar (Desktop) */}
        <div className="hidden lg:block lg:col-span-3 sticky top-24">
          <ListingFilters
            categories={categories}
            filters={filters}
            onFilterChange={setFilters}
          />
        </div>

        {/* Mobile Filter Drawer Modal */}
        {isMobileFiltersOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-xl p-4 overflow-y-auto animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-sm font-bold text-white font-display">Filters</span>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <ListingFilters
              categories={categories}
              filters={filters}
              onFilterChange={(newF) => setFilters(newF)}
            />

            <div className="mt-4 pt-3 border-t border-white/10">
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="w-full font-bold shadow-lg shadow-brand-400/20"
              >
                <Check className="w-4 h-4 mr-1.5" />
                <span>Apply Filters ({listings.length} items)</span>
              </Button>
            </div>
          </div>
        )}

        {/* Right Product Grid (9 cols) */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <div className="py-24 text-center space-y-3">
              <div className="animate-spin w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
              <p className="text-xs text-slate-400 font-mono">{t('loading')}</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="bg-[#14151c]/80 rounded-4xl border border-white/[0.08] p-12 text-center space-y-4 backdrop-blur-md">
              <PackageOpen className="w-12 h-12 text-slate-500 mx-auto" />
              <h3 className="text-lg font-bold text-white">
                {t('no_items_found')}
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Try widening your distance radius or clearing some category filters.
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFilters({ listingType: 'ALL' })}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map((item) => {
                // Each mode keeps its own card grammar here too — an auction
                // is a full-width strip (col-span-full), not a grid tile,
                // even mixed into search results.
                if (item.listing_type === 'AUCTION') {
                  return (
                    <div key={item.id} className="sm:col-span-2 lg:col-span-3">
                      <AuctionCard listing={item} />
                    </div>
                  );
                }
                if (item.listing_type === 'EXCHANGE') {
                  return <ExchangeCard key={item.id} listing={item} />;
                }
                return <ListingCard key={item.id} listing={item} />;
              })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
