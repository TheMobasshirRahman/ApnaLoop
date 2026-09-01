'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HelpCircle, PlusCircle, AlertCircle, MapPin, Sparkles } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { NeedsService } from '@/services/needs.service';
import { ListingsService } from '@/services/listings.service';
import { Category } from '@/types/marketplace';
import { NOIDA_NEIGHBORHOODS } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';

export default function CreateNeedPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { userId } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [maxBudget, setMaxBudget] = useState<number | ''>('');
  const [radiusKm, setRadiusKm] = useState(5);
  const [neighborhood, setNeighborhood] = useState('Knowledge Park I/II/III');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ListingsService.getCategories().then((cats) => {
      setCategories(cats);
      if (cats.length > 0) setCategoryId(cats[0].id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a title for what you need');
      return;
    }
    if (!description.trim()) {
      setError('Please describe what you are looking for');
      return;
    }
    if (!userId) {
      setError('Please sign in to post a need.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const loc = NOIDA_NEIGHBORHOODS.find((n) => n.name === neighborhood) || NOIDA_NEIGHBORHOODS[0];

      await NeedsService.createNeed({
        title: title.trim(),
        description: description.trim(),
        category_id: categoryId,
        max_budget: typeof maxBudget === 'number' ? maxBudget : undefined,
        radius_km: radiusKm,
        city: loc.city,
        neighborhood: loc.name,
        userId,
      });

      router.push('/needs');
    } catch (err: any) {
      setError(err.message || 'Failed to post need');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/15 border border-purple-500/30 rounded-full text-purple-300 text-xs font-bold font-mono">
          <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
          <span>Broadcast Community Request</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Post to &ldquo;I Need&rdquo; <span className="gradient-text-purple">Board</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Neighbors with matching extra items will be notified and can contact you with an offer.
        </p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#14151c]/90 rounded-4xl border border-white/[0.08] p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-xl text-slate-100"
      >
        <Input
          label="What are you looking for?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Electric Kettle / Induction Cooker for hostel room"
          required
        />

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
            Detailed Requirements
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="Specify preferred brand, size, specifications, and how soon you need it..."
            className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-2xl text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all"
            required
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
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#121319]">
                  {cat.name_en}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Max Budget (₹ - Optional)"
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="e.g. 1000"
            hint="Leave blank if flexible"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/[0.08]">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Your Neighborhood
            </label>
            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              {NOIDA_NEIGHBORHOODS.map((loc) => (
                <option key={loc.name} value={loc.name} className="bg-[#121319]">
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 font-mono">
              Search Radius
            </label>
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-2xl text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value={1} className="bg-[#121319]">Within 1 km (Immediate College/Hostel)</option>
              <option value={3} className="bg-[#121319]">Within 3 km</option>
              <option value={5} className="bg-[#121319]">Within 5 km (Recommended)</option>
              <option value={10} className="bg-[#121319]">Within 10 km (Greater Noida)</option>
              <option value={25} className="bg-[#121319]">Within 25 km (Noida + Gr. Noida)</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-red-500/10 text-red-300 text-xs font-semibold rounded-2xl border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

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
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-6 shadow-lg shadow-purple-600/30"
            size="md"
            isLoading={isLoading}
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            <span>Broadcast Need Now</span>
          </Button>
        </div>

      </form>

    </div>
  );
}
