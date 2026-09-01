'use client';

import React from 'react';
import { Category, ListingType } from '@/types/marketplace';
import { Button } from '@/components/common/Button';
import { MapPin, SlidersHorizontal, ArrowLeftRight, Flame, ShoppingBag, RotateCcw, Sparkles } from 'lucide-react';
import { ListingFilterOptions } from '@/services/listings.service';

interface ListingFiltersProps {
  categories: Category[];
  filters: ListingFilterOptions;
  onFilterChange: (filters: ListingFilterOptions) => void;
}

export function ListingFilters({
  categories,
  filters,
  onFilterChange
}: ListingFiltersProps) {
  const radiusOptions = [1, 3, 5, 10, 25];

  const handleTypeSelect = (type: 'ALL' | 'SELL' | 'EXCHANGE' | 'AUCTION') => {
    onFilterChange({ ...filters, listingType: type });
  };

  const handleCategorySelect = (categoryId: string) => {
    onFilterChange({
      ...filters,
      categoryId: filters.categoryId === categoryId ? undefined : categoryId
    });
  };

  const handleRadiusSelect = (radius: number) => {
    onFilterChange({
      ...filters,
      maxDistanceKm: filters.maxDistanceKm === radius ? undefined : radius
    });
  };

  const handleReset = () => {
    onFilterChange({
      listingType: 'ALL',
      categoryId: undefined,
      maxDistanceKm: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sortBy: 'newest'
    });
  };

  return (
    <div className="bg-[#121319]/90 border border-white/10 rounded-3xl p-5 space-y-6 shadow-xl backdrop-blur-xl text-slate-100">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 text-sm font-bold text-white font-display">
          <SlidersHorizontal className="w-4 h-4 text-brand-400" />
          <span>Discovery Filters</span>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Listing Mode Pill Switcher */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2.5 font-mono">
          Commerce Mode
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleTypeSelect('ALL')}
            className={`py-2 px-3 text-xs font-bold rounded-2xl border text-left transition-all ${
              !filters.listingType || filters.listingType === 'ALL'
                ? 'bg-white text-black border-white shadow-md'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]'
            }`}
          >
            All Items
          </button>

          <button
            type="button"
            onClick={() => handleTypeSelect('SELL')}
            className={`py-2 px-3 text-xs font-bold rounded-2xl border text-left flex items-center gap-1.5 transition-all ${
              filters.listingType === 'SELL'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-md shadow-emerald-500/10'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-emerald-500/10'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Direct Buy</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeSelect('EXCHANGE')}
            className={`py-2 px-3 text-xs font-bold rounded-2xl border text-left flex items-center gap-1.5 transition-all ${
              filters.listingType === 'EXCHANGE'
                ? 'bg-blue-500/20 text-blue-300 border-blue-400/50 shadow-md shadow-blue-500/10'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-blue-500/10'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Exchange</span>
          </button>

          <button
            type="button"
            onClick={() => handleTypeSelect('AUCTION')}
            className={`py-2 px-3 text-xs font-bold rounded-2xl border text-left flex items-center gap-1.5 transition-all ${
              filters.listingType === 'AUCTION'
                ? 'bg-orange-500/20 text-orange-300 border-orange-400/50 shadow-md shadow-orange-500/10'
                : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-orange-500/10'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Auctions</span>
          </button>
        </div>
      </div>

      {/* Hyperlocal Radius Filter */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1 font-mono">
            <MapPin className="w-3.5 h-3.5 text-brand-400" />
            <span>Max Distance</span>
          </label>
          <span className="text-xs font-bold text-brand-400 font-mono">
            {filters.maxDistanceKm ? `${filters.maxDistanceKm} km` : 'Any Distance'}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {radiusOptions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRadiusSelect(r)}
              className={`py-1.5 text-xs font-bold rounded-xl border text-center transition-all ${
                filters.maxDistanceKm === r
                  ? 'bg-brand-400 text-black border-brand-400 shadow-md shadow-brand-400/20'
                  : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]'
              }`}
            >
              {r} km
            </button>
          ))}
        </div>
      </div>

      {/* Categories List */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 font-mono">
          Categories
        </label>
        <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isSelected = filters.categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl text-xs text-left transition-all ${
                  isSelected
                    ? 'bg-brand-400/15 text-brand-300 font-bold border border-brand-400/30'
                    : 'text-slate-300 hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                <span>{cat.name_en}</span>
                {isSelected && <span className="w-2 h-2 rounded-full bg-brand-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort By Dropdown */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 font-mono">
          Sort Results By
        </label>
        <select
          value={filters.sortBy || 'newest'}
          onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value as ListingFilterOptions['sortBy'] })}
          className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-400 focus:border-brand-400"
        >
          <option value="newest" className="bg-[#121319]">Newest First</option>
          <option value="distance" className="bg-[#121319]">Nearest Distance (Hyperlocal)</option>
          <option value="price_asc" className="bg-[#121319]">Price: Low to High</option>
          <option value="price_desc" className="bg-[#121319]">Price: High to Low</option>
        </select>
      </div>

    </div>
  );
}
