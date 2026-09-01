'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  PlusCircle,
  UploadCloud,
  X,
  Flame,
  ArrowLeftRight,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { ListingsService } from '@/services/listings.service';
import { Category, ItemCondition, ListingType } from '@/types/marketplace';
import { NOIDA_NEIGHBORHOODS } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';
import { uploadListingImages } from '@/lib/imageUpload';
import { isSupabaseConfigured } from '@/lib/supabase/client';

const MAX_LISTING_IMAGES = 5;

const SAMPLE_DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&auto=format&fit=crop&q=80',
];

export default function CreateListingPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { userId, profile, isLoading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  // Form State
  const [listingType, setListingType] = useState<ListingType>('SELL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [condition, setCondition] = useState<ItemCondition>('USED_GOOD');
  const [price, setPrice] = useState<number | ''>('');
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [neighborhood, setNeighborhood] = useState('Knowledge Park I/II/III');
  const [hasItemDescription, setHasItemDescription] = useState('');
  const [wantsItemDescription, setWantsItemDescription] = useState('');
  const [auctionDurationHours, setAuctionDurationHours] = useState(24);
  const [selectedImages, setSelectedImages] = useState<string[]>([SAMPLE_DEMO_IMAGES[0]]);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ListingsService.getCategories().then(cats => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0].id);
    });
  }, []);

  const handleAddSampleImage = (url: string) => {
    if (!selectedImages.includes(url) && selectedImages.length < MAX_LISTING_IMAGES) {
      setSelectedImages([...selectedImages, url]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const handleRealFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0 || !userId) return;

    const remainingSlots = MAX_LISTING_IMAGES - selectedImages.length;
    if (remainingSlots <= 0) {
      setUploadErrors([`You can attach up to ${MAX_LISTING_IMAGES} photos.`]);
      return;
    }

    setIsUploadingImages(true);
    setUploadErrors([]);
    const { images, errors } = await uploadListingImages(files.slice(0, remainingSlots), userId);
    if (errors.length > 0) setUploadErrors(errors);
    if (images.length > 0) {
      setSelectedImages((prev) => [...prev, ...images.map((img) => img.signedUrl)].slice(0, MAX_LISTING_IMAGES));
    }
    setIsUploadingImages(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a listing title');
      return;
    }
    if (listingType === 'SELL' && (price === '' || price < 0)) {
      setError('Please provide a valid price');
      return;
    }
    if (listingType === 'AUCTION' && (price === '' || price <= 0)) {
      setError('Please provide a valid starting price for the auction');
      return;
    }
    if (listingType === 'EXCHANGE' && !wantsItemDescription.trim()) {
      setError('Please specify what item you want in exchange');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const selectedLoc = NOIDA_NEIGHBORHOODS.find(n => n.name === neighborhood) || NOIDA_NEIGHBORHOODS[0];
      
      const newListing = await ListingsService.createListing({
        title: title.trim(),
        description: description.trim(),
        category_id: categoryId,
        condition,
        listing_type: listingType,
        price: listingType === 'EXCHANGE' ? 0 : (typeof price === 'number' ? price : 0),
        is_negotiable: isNegotiable,
        neighborhood: selectedLoc.name,
        latitude: selectedLoc.lat,
        longitude: selectedLoc.lng,
        has_item_description: listingType === 'EXCHANGE' ? hasItemDescription.trim() : undefined,
        wants_item_description: listingType === 'EXCHANGE' ? wantsItemDescription.trim() : undefined,
        auction_duration_hours: listingType === 'AUCTION' ? auctionDurationHours : undefined,
        imageUrls: selectedImages,
        seller_id: userId || undefined,
        seller: profile || undefined,
      });

      router.push(`/listings/${newListing.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create listing');
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">

      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Post an Item to <span className="gradient-text-lime">ApnaLoop</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Reach hundreds of verified neighbors and students around you in Greater Noida.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#14151c]/90 rounded-4xl border border-white/[0.08] p-6 sm:p-8 space-y-8 shadow-2xl backdrop-blur-xl text-slate-100">
        
        {/* Step 1: Mode Selector */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
            1. Select Commerce Mode
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            {/* Direct Buy / Sell */}
            <button
              type="button"
              onClick={() => setListingType('SELL')}
              className={`p-4 rounded-3xl border text-left flex flex-col justify-between gap-3 transition-all ${
                listingType === 'SELL'
                  ? 'bg-emerald-500/15 border-emerald-400/50 ring-2 ring-emerald-500/30'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-white">Direct Buy / Sell</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Fixed price or negotiable meetup</div>
              </div>
            </button>

            {/* Exchange */}
            <button
              type="button"
              onClick={() => setListingType('EXCHANGE')}
              className={`p-4 rounded-3xl border text-left flex flex-col justify-between gap-3 transition-all ${
                listingType === 'EXCHANGE'
                  ? 'bg-blue-500/15 border-blue-400/50 ring-2 ring-blue-500/30'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <ArrowLeftRight className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-white">Barter & Swap</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Trade for other items (0 cash)</div>
              </div>
            </button>

            {/* Auction */}
            <button
              type="button"
              onClick={() => setListingType('AUCTION')}
              className={`p-4 rounded-3xl border text-left flex flex-col justify-between gap-3 transition-all ${
                listingType === 'AUCTION'
                  ? 'bg-orange-500/15 border-orange-400/50 ring-2 ring-orange-500/30'
                  : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.06]'
              }`}
            >
              <div className="w-9 h-9 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                <Flame className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="font-bold text-sm text-white">Live Blitz Auction</div>
                <div className="text-[11px] text-slate-400 mt-0.5">Dynamic bidding clock</div>
              </div>
            </button>

          </div>
        </div>

        {/* Step 2: Listing Details */}
        <div className="space-y-4 pt-4 border-t border-white/[0.08]">
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
            2. Item Title & Description
          </label>

          <Input
            label="Item Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Sony WH-1000XM4 Noise Cancelling Headphones"
            required
          />

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Description & Specifications
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Describe condition, reason for selling, bill/box availability, and meetup availability..."
              className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-brand-400 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#121319]">
                    {cat.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                Item Condition
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as ItemCondition)}
                className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
              >
                <option value="NEW" className="bg-[#121319]">Brand New (Sealed)</option>
                <option value="LIKE_NEW" className="bg-[#121319]">Like New (Barely Used)</option>
                <option value="USED_GOOD" className="bg-[#121319]">Gently Used (Good Condition)</option>
                <option value="USED_FAIR" className="bg-[#121319]">Fair (Visible Wear)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 3: Pricing / Auction / Exchange Parameters */}
        <div className="space-y-4 pt-4 border-t border-white/[0.08]">
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
            3. Pricing & Terms
          </label>

          {listingType === 'SELL' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Selling Price (₹)"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="e.g. 2400"
                  required
                />

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="negotiable"
                    checked={isNegotiable}
                    onChange={(e) => setIsNegotiable(e.target.checked)}
                    className="w-4 h-4 rounded text-brand-400 bg-white/10 border-white/20 focus:ring-brand-400"
                  />
                  <label htmlFor="negotiable" className="text-xs font-semibold text-slate-300">
                    Open to price negotiation
                  </label>
                </div>
              </div>
            </div>
          )}

          {listingType === 'AUCTION' && (
            <div className="space-y-4 p-4 bg-orange-500/10 border border-orange-500/20 rounded-3xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Starting Bid (₹)"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="e.g. 500"
                  required
                />

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
                    Auction Duration
                  </label>
                  <select
                    value={auctionDurationHours}
                    onChange={(e) => setAuctionDurationHours(Number(e.target.value))}
                    className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value={12} className="bg-[#121319]">12 Hours (Flash Blitz)</option>
                    <option value={24} className="bg-[#121319]">24 Hours (1 Day)</option>
                    <option value={48} className="bg-[#121319]">48 Hours (2 Days)</option>
                    <option value={72} className="bg-[#121319]">72 Hours (3 Days)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {listingType === 'EXCHANGE' && (
            <div className="space-y-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-3xl">
              <Input
                label="What are you offering (HAS)?"
                value={hasItemDescription}
                onChange={(e) => setHasItemDescription(e.target.value)}
                placeholder="e.g. Logitech MX Master 3S Mouse in Box"
              />

              <Input
                label="What do you want in return (WANTS)?"
                value={wantsItemDescription}
                onChange={(e) => setWantsItemDescription(e.target.value)}
                placeholder="e.g. Mechanical Keyboard (Tactile/Linear switches) or Kindle"
                required
              />
            </div>
          )}
        </div>

        {/* Step 4: Neighborhood Location */}
        <div className="space-y-4 pt-4 border-t border-white/[0.08]">
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
            4. Pickup Neighborhood (Greater Noida / Noida)
          </label>
          <select
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
          >
            {NOIDA_NEIGHBORHOODS.map((loc) => (
              <option key={loc.name} value={loc.name} className="bg-[#121319]">
                {loc.name} ({loc.city})
              </option>
            ))}
          </select>
        </div>

        {/* Step 5: Images & Quick Demo Pickers */}
        <div className="space-y-3 pt-4 border-t border-white/[0.08]">
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
            5. Photos (Up to 5)
          </label>

          {/* Selected photos preview */}
          <div className="flex flex-wrap gap-3">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-2xl overflow-hidden border border-white/15 group">
                <Image src={img} alt="" fill sizes="96px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  className="absolute top-1 right-1 p-1 bg-black/70 hover:bg-red-500 rounded-full text-white transition-colors z-10"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {isSupabaseConfigured() && (
            <div>
              <label
                htmlFor="real-photo-upload"
                className={`flex items-center justify-center gap-2 px-4 py-3 bg-brand-400/10 hover:bg-brand-400/15 border border-dashed border-brand-400/40 rounded-2xl text-xs font-bold text-brand-300 transition-colors ${
                  isUploadingImages || selectedImages.length >= MAX_LISTING_IMAGES ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }`}
              >
                <UploadCloud className="w-4 h-4" />
                <span>{isUploadingImages ? 'Uploading & resizing...' : 'Upload real photos from your device'}</span>
              </label>
              <input
                ref={fileInputRef}
                id="real-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleRealFileUpload}
                disabled={isUploadingImages || selectedImages.length >= MAX_LISTING_IMAGES}
                className="hidden"
              />
              {uploadErrors.length > 0 && (
                <div className="mt-2 space-y-1">
                  {uploadErrors.map((err, i) => (
                    <p key={i} className="text-[11px] text-red-300">{err}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="text-xs text-slate-400 pt-2">
            <span className="font-semibold text-slate-300 block mb-1">Demo Photo Presets (Click to add):</span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_DEMO_IMAGES.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleAddSampleImage(url)}
                  className="px-2.5 py-1 bg-white/[0.04] hover:bg-white/[0.08] rounded-xl border border-white/10 text-[11px] font-mono text-slate-300"
                >
                  + Sample {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Error Feedback */}
        {error && (
          <div className="p-3.5 bg-red-500/10 text-red-300 text-xs font-semibold rounded-2xl border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="font-bold shadow-lg shadow-brand-400/20"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Publish Item Now</span>
          </Button>
        </div>

      </form>

    </div>
  );
}
