'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  MapPin,
  ShieldCheck,
  Star,
  Package,
  Flame,
  ArrowLeftRight,
  Edit3,
  CheckCircle2,
  PlusCircle,
  Sparkles,
  LogOut
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { RatingStars } from '@/components/common/RatingStars';
import { ListingCard } from '@/components/listings/ListingCard';
import { ListingsService } from '@/services/listings.service';
import { Listing } from '@/types/marketplace';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';

export default function ProfilePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { profile, userId, isLoading: authLoading, signOut, isMock } = useAuth();
  const [activeTab, setActiveTab] = useState<'listings' | 'reviews'>('listings');
  const [myListings, setMyListings] = useState<Listing[]>([]);

  useEffect(() => {
    if (!userId) return;
    ListingsService.getListings({}).then((all) => {
      setMyListings(all.filter((l) => l.seller_id === userId));
    });
  }, [userId]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-24 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Sign in to view your profile</h2>
        <Link href="/login?next=/profile">
          <Button variant="primary">Log In</Button>
        </Link>
      </div>
    );
  }

  const user = profile;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Profile Header Card */}
      <div className="bg-[#14151c]/90 rounded-4xl border border-white/[0.08] p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="relative w-20 h-20 rounded-3xl bg-white/10 overflow-hidden ring-2 ring-brand-400/40 shadow-md">
            {user.avatar_url ? (
              <Image src={user.avatar_url} alt={user.full_name} fill className="object-cover" />
            ) : (
              <User className="w-10 h-10 m-auto text-slate-400" />
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold text-white tracking-tight">
                {user.full_name}
              </h1>
              {user.is_verified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-400/10 text-brand-300 border border-brand-400/30 text-xs font-bold font-mono">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-400" />
                  Verified Neighbor
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-brand-400" />
                <span>{user.neighborhood}, {user.city}</span>
              </span>
              <span>•</span>
              <RatingStars rating={user.rating_avg} count={user.rating_count} />
            </div>

            {user.bio && (
              <p className="text-xs text-slate-300 max-w-md mt-1 leading-relaxed">
                {user.bio}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 w-full sm:w-auto">
          <Link href="/listings/create">
            <Button variant="primary" size="sm" className="w-full font-bold shadow-lg shadow-brand-400/20">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              <span>{t('post_item')}</span>
            </Button>
          </Link>
          {!isMock && (
            <Button variant="secondary" size="sm" className="w-full font-bold" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-1.5" />
              <span>Sign Out</span>
            </Button>
          )}
        </div>
      </div>

      {/* Trust Stats Overview (Bento Grid) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#14151c]/80 p-4 rounded-3xl border border-white/[0.08] text-center backdrop-blur-md">
          <div className="text-2xl font-black text-brand-400 font-mono">{user.transaction_count}</div>
          <div className="text-xs font-semibold text-slate-400 mt-0.5 font-mono">Completed Deals</div>
        </div>
        <div className="bg-[#14151c]/80 p-4 rounded-3xl border border-white/[0.08] text-center backdrop-blur-md">
          <div className="text-2xl font-black text-amber-400 font-mono">{user.rating_avg} ★</div>
          <div className="text-xs font-semibold text-slate-400 mt-0.5 font-mono">Reputation Score</div>
        </div>
        <div className="bg-[#14151c]/80 p-4 rounded-3xl border border-white/[0.08] text-center backdrop-blur-md">
          <div className="text-2xl font-black text-blue-400 font-mono">100%</div>
          <div className="text-xs font-semibold text-slate-400 mt-0.5 font-mono">Response Rate</div>
        </div>
        <div className="bg-[#14151c]/80 p-4 rounded-3xl border border-white/[0.08] text-center backdrop-blur-md">
          <div className="text-lg font-black text-purple-400 font-mono truncate">Greater Noida</div>
          <div className="text-xs font-semibold text-slate-400 mt-0.5 font-mono">Primary Hub</div>
        </div>
      </div>

      {/* Activity Tabs */}
      <div className="space-y-6">
        <div className="flex border-b border-white/[0.08] gap-6">
          <button
            onClick={() => setActiveTab('listings')}
            className={`pb-3 text-sm font-bold font-mono transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'listings'
                ? 'border-brand-400 text-brand-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>My Active Listings ({myListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 text-sm font-bold font-mono transition-all border-b-2 flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-brand-400 text-brand-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Neighbor Reviews ({user.rating_count})</span>
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'listings' && (
          <div>
            {myListings.length === 0 ? (
              <div className="bg-[#14151c]/80 rounded-3xl border border-white/[0.08] p-8 text-center text-xs text-slate-400 backdrop-blur-md">
                You haven&apos;t posted any listings yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myListings.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="bg-[#14151c]/80 rounded-4xl border border-white/[0.08] p-6 space-y-4 backdrop-blur-md">
            <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">Priya Verma (Knowledge Park III)</span>
                <RatingStars rating={5} showCount={false} />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                &ldquo;Super smooth transaction! Met at Galgotias campus gate. The bicycle was in pristine condition as described.&rdquo;
              </p>
            </div>

            <div className="p-4 bg-white/[0.03] rounded-2xl border border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-white">Vikram Singh (Pari Chowk)</span>
                <RatingStars rating={5} showCount={false} />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                &ldquo;Great buyer for the keyboard auction. Instant communication and punctual pickup.&rdquo;
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
