'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
  Heart,
  Share2,
  Flag,
  ArrowLeftRight,
  AlertCircle,
  User,
  UserX,
  UserCheck,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { RatingStars } from '@/components/common/RatingStars';
import { ImageGallery } from '@/components/listings/ImageGallery';
import { LiveBiddingSection } from '@/components/auctions/LiveBiddingSection';
import { SwapProposalModal } from '@/components/exchange/SwapProposalModal';
import { ReportModal } from '@/components/common/ReportModal';
import { ReviewModal } from '@/components/common/ReviewModal';
import { MarkCompletedModal } from '@/components/common/MarkCompletedModal';
import { ListingsService } from '@/services/listings.service';
import { ChatService } from '@/services/chat.service';
import { ReviewsService } from '@/services/reviews.service';
import { BlocksService } from '@/services/blocks.service';
import { Listing, ListingType } from '@/types/marketplace';
import { formatDistance } from '@/lib/geo';
import { formatRelativeTime } from '@/utils/date';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';

const LISTING_TYPE_BADGE_VARIANT: Record<ListingType, 'sell' | 'exchange' | 'auction'> = {
  SELL: 'sell',
  EXCHANGE: 'exchange',
  AUCTION: 'auction',
};

interface ListingDetailClientProps {
  initialListing: Listing | null;
  listingId: string;
}

export function ListingDetailClient({ initialListing, listingId }: ListingDetailClientProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const { userId } = useAuth();

  const [listing, setListing] = useState<Listing | null>(initialListing);
  const [isFavorited, setIsFavorited] = useState(initialListing?.is_favorited || false);
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [isMarkCompletedOpen, setIsMarkCompletedOpen] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const isOwner = Boolean(listing && userId && listing.seller_id === userId);

  useEffect(() => {
    if (!listing?.seller_id || !userId || isOwner) return;
    BlocksService.isBlocked(userId, listing.seller_id).then(setIsBlocked);
    ReviewsService.canReview(userId, listing.seller_id, listing.id).then(setCanReview);
  }, [listing?.seller_id, listing?.id, userId, isOwner]);

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white font-display">Listing Not Found</h2>
        <p className="text-slate-400 text-sm">
          This listing may have been completed, exchanged, or removed by the owner.
        </p>
        <Link href="/">
          <Button variant="primary" size="sm">Back to Home</Button>
        </Link>
      </div>
    );
  }

  const handleStartChat = async () => {
    if (!userId) {
      router.push(`/login?next=/listings/${listing.id}`);
      return;
    }
    try {
      const conv = await ChatService.getOrCreateConversation(listing.id, userId, listing.seller_id);
      router.push(`/chat?convId=${conv.id}`);
    } catch {
      router.push('/chat');
    }
  };

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleToggleBlock = async () => {
    if (!userId) {
      router.push(`/login?next=/listings/${listing.id}`);
      return;
    }
    if (isBlocked) {
      await BlocksService.unblockUser(userId, listing.seller_id);
      setIsBlocked(false);
    } else {
      await BlocksService.blockUser(userId, listing.seller_id);
      setIsBlocked(true);
    }
  };

  const handleRefreshListing = async () => {
    const fresh = await ListingsService.getListingById(listingId);
    if (fresh) setListing(fresh);
  };

  const showStickyChat = listing.listing_type === 'SELL' && !isOwner;
  const showStickySwap = listing.listing_type === 'EXCHANGE' && !isOwner;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 pb-28 lg:pb-12">

      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
        <Link href="/" className="hover:text-brand-400 transition-colors">Home</Link>
        <span>/</span>
        <Link href={`/search?category=${listing.category_id}`} className="hover:text-brand-400 transition-colors">
          {listing.category?.name_en || 'Category'}
        </Link>
        <span>/</span>
        <span className="text-slate-200 truncate max-w-xs">{listing.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Image Gallery & Description (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <ImageGallery images={listing.images || []} title={listing.title} />

          {/* Item Description Card */}
          <div className="bg-[#14151c]/90 rounded-3xl border border-white/[0.08] p-6 space-y-4 shadow-xl backdrop-blur-md">
            <h3 className="text-base font-bold text-white font-display">
              Description & Details
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>

            {/* Condition and Category Tags */}
            <div className="pt-4 border-t border-white/[0.08] flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 bg-white/[0.04] border border-white/10 rounded-xl font-medium text-slate-300 font-mono">
                Condition: <span className="text-brand-400 font-bold">{listing.condition}</span>
              </span>
              <span className="px-3 py-1 bg-white/[0.04] border border-white/10 rounded-xl font-medium text-slate-300 font-mono">
                Category: <span className="text-white font-bold">{listing.category?.name_en}</span>
              </span>
              <span className="px-3 py-1 bg-white/[0.04] border border-white/10 rounded-xl font-medium text-slate-300 font-mono">
                Posted: <span className="text-slate-200 font-bold">{formatRelativeTime(listing.created_at)}</span>
              </span>
            </div>
          </div>

          {/* Barter Exchange Details Box if Exchange mode */}
          {listing.listing_type === 'EXCHANGE' && (
            <div className="bg-blue-500/10 rounded-3xl border border-blue-500/30 p-6 space-y-4">
              <div className="flex items-center gap-2 text-blue-300 font-bold text-sm font-display">
                <ArrowLeftRight className="w-4 h-4 text-blue-400" />
                <span>Barter / Swap Preferences</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-black/30 p-4 rounded-2xl border border-blue-500/20">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block mb-1 font-mono">
                    Owner Offering (HAS)
                  </span>
                  <p className="text-xs text-slate-100 font-medium">
                    {listing.has_item_description || listing.title}
                  </p>
                </div>

                <div className="bg-black/30 p-4 rounded-2xl border border-blue-500/20">
                  <span className="text-[10px] font-black uppercase tracking-wider text-blue-400 block mb-1 font-mono">
                    Owner Wants In Return (WANTS)
                  </span>
                  <p className="text-xs text-blue-200 font-bold">
                    {listing.wants_item_description || 'Open to matching offers'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Safety & Meetup Guide */}
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl flex items-start gap-3 text-xs text-emerald-300">
            <ShieldCheck className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-white block">Hyperlocal Safety First</span>
              <p className="text-emerald-200/80 leading-relaxed">
                {t('meetup_safety_tip')} (Knowledge Park, Pari Chowk Metro, college campus security gates).
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Pricing, Auction Engine, Actions & Seller Profile (5 cols) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Main Price & Action Card */}
          <div className="bg-paper rounded-2xl p-6 space-y-5 shadow-pin text-paper-ink">

            {/* Title & Badge */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant={LISTING_TYPE_BADGE_VARIANT[listing.listing_type]}>
                  {listing.listing_type === 'SELL' && 'For sale'}
                  {listing.listing_type === 'EXCHANGE' && 'Swap'}
                  {listing.listing_type === 'AUCTION' && 'Live auction'}
                </Badge>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handleShare}
                    className="p-2.5 text-paper-ink-soft hover:text-paper-ink rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus-ring"
                    title="Share listing link"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsFavorited(!isFavorited)}
                    className="p-2.5 text-paper-ink-soft hover:text-departure rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus-ring"
                    title="Save to favorites"
                  >
                    <Heart className={`w-4 h-4 ${isFavorited ? 'fill-departure text-departure' : ''}`} />
                  </button>
                  {!isOwner && (
                    <button
                      onClick={() => setIsReportOpen(true)}
                      className="p-2.5 text-paper-ink-soft hover:text-departure rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus-ring"
                      title={t('report_listing')}
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl font-bold text-paper-ink leading-snug">
                {listing.title}
              </h1>
            </div>

            {/* Trust strip: verification, rating, distance, and response time
                carry the same visual weight as price — this is the decision
                data for a stranger-to-stranger transaction, not fine print. */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-3 border-y border-paper-ink/10 text-xs">
              {listing.seller?.is_verified && (
                <span className="flex items-center gap-1 font-semibold text-sell-text">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
              {listing.seller && (
                <span className="font-semibold text-paper-ink">
                  ★ {listing.seller.rating_avg.toFixed(1)} <span className="text-paper-ink-soft font-normal">({listing.seller.rating_count})</span>
                </span>
              )}
              <span className="font-mono font-medium text-paper-ink-soft">{formatDistance(listing.distance_km)}</span>
              <span className="text-paper-ink-soft">Usually replies within a few hours</span>
            </div>

            {/* Price display */}
            <div>
              <PriceDisplay price={listing.price} listingType={listing.listing_type} size="lg" surface="paper" />
              {listing.is_negotiable && listing.listing_type === 'SELL' && (
                <span className="text-xs text-paper-ink-soft block mt-1">
                  Price is negotiable
                </span>
              )}
            </div>

            {/* If Auction: Mount Live Bidding Component */}
            {listing.listing_type === 'AUCTION' && listing.auction && (
              <LiveBiddingSection
                auction={listing.auction}
                listing={listing}
                currentUserId={userId || undefined}
              />
            )}

            {/* If Exchange: Propose Swap — also mirrored in the sticky
                bottom bar below for thumb reach on mobile. */}
            {listing.listing_type === 'EXCHANGE' && !isOwner && (
              <div className="hidden lg:block">
                <Button
                  variant="exchange"
                  size="lg"
                  onClick={() => setIsSwapModalOpen(true)}
                  className="w-full"
                >
                  <ArrowLeftRight className="w-4 h-4 mr-2" />
                  <span>Propose a swap</span>
                </Button>
              </div>
            )}

            {/* Standard Sell / Buy Actions — mirrored below for mobile */}
            {listing.listing_type === 'SELL' && !isOwner && (
              <div className="hidden lg:block">
                <Button variant="primary" size="lg" onClick={handleStartChat} className="w-full">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  <span>{t('chat_with_seller')}</span>
                </Button>
              </div>
            )}

            {/* Seller-only: mark this SELL listing completed with a buyer */}
            {listing.listing_type === 'SELL' && isOwner && listing.status === 'ACTIVE' && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setIsMarkCompletedOpen(true)}
                className="w-full font-bold"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                <span>{t('mark_completed_cta')}</span>
              </Button>
            )}

            {/* Buyer-side: leave a review once a completed transaction is on record */}
            {!isOwner && canReview && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setIsReviewOpen(true)}
                className="w-full font-bold"
              >
                <Star className="w-4 h-4 mr-2 text-amber-400" />
                <span>{t('leave_review_cta')}</span>
              </Button>
            )}

            {isCopied && (
              <div className="p-2.5 bg-brand-400/10 border border-brand-400/30 text-brand-300 text-xs font-semibold rounded-2xl text-center">
                Link copied to clipboard!
              </div>
            )}
          </div>

          {/* Seller Profile Card */}
          {listing.seller && (
            <div className="bg-[#14151c]/90 rounded-3xl border border-white/[0.08] p-6 space-y-4 shadow-xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
                  Seller & Reputation
                </div>
                {!isOwner && userId && (
                  <button
                    onClick={handleToggleBlock}
                    title={isBlocked ? t('unblock_user') : t('block_user')}
                    className={`p-1.5 rounded-full transition-colors ${isBlocked ? 'text-brand-400' : 'text-slate-500 hover:text-red-400'}`}
                  >
                    {isBlocked ? <UserCheck className="w-4 h-4" /> : <UserX className="w-4 h-4" />}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3.5">
                <div className="relative w-12 h-12 rounded-full bg-white/10 overflow-hidden ring-2 ring-brand-400/30">
                  {listing.seller.avatar_url ? (
                    <Image src={listing.seller.avatar_url} alt="" fill className="object-cover" />
                  ) : (
                    <User className="w-6 h-6 m-auto text-slate-400" />
                  )}
                </div>

                <div>
                  <div className="font-bold text-sm text-white flex items-center gap-1.5 font-display">
                    <span>{listing.seller.full_name}</span>
                    {listing.seller.is_verified && (
                      <span title="Verified Member">
                        <ShieldCheck className="w-4 h-4 text-brand-400" />
                      </span>
                    )}
                    {listing.seller.phone_verified && (
                      <span title={t('phone_verified_badge')}>
                        <ShieldAlert className="w-4 h-4 text-emerald-400" />
                      </span>
                    )}
                  </div>
                  <RatingStars rating={listing.seller.rating_avg} count={listing.seller.rating_count} />
                </div>
              </div>

              {listing.seller.bio && (
                <p className="text-xs text-slate-300 leading-relaxed bg-white/[0.03] border border-white/[0.06] p-3.5 rounded-2xl">
                  &ldquo;{listing.seller.bio}&rdquo;
                </p>
              )}

              {!isOwner && (
                <div className="pt-2 flex items-center justify-between text-xs text-slate-400 font-mono">
                  <span>{listing.seller.transaction_count} completed deals</span>
                  <button
                    onClick={handleStartChat}
                    className="text-brand-400 font-bold hover:underline"
                  >
                    Direct Message
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Swap Proposal Modal */}
      <SwapProposalModal
        isOpen={isSwapModalOpen}
        onClose={() => setIsSwapModalOpen(false)}
        targetListing={listing}
      />

      <ReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} targetType="listing" targetId={listing.id} />

      {listing.seller && (
        <ReviewModal
          isOpen={isReviewOpen}
          onClose={() => setIsReviewOpen(false)}
          revieweeId={listing.seller.id}
          revieweeName={listing.seller.full_name}
          listingId={listing.id}
        />
      )}

      {userId && (
        <MarkCompletedModal
          isOpen={isMarkCompletedOpen}
          onClose={() => setIsMarkCompletedOpen(false)}
          listingId={listing.id}
          sellerId={userId}
          onCompleted={handleRefreshListing}
        />
      )}

      {/* Primary action, lower third, thumb reach — mobile only; the
          desktop equivalent sits inline in the price card above. */}
      {(showStickyChat || showStickySwap) && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 p-3 bg-board/95 border-t border-board-line">
          {showStickyChat && (
            <Button variant="primary" size="lg" onClick={handleStartChat} className="w-full">
              <MessageSquare className="w-4 h-4 mr-2" />
              <span>{t('chat_with_seller')}</span>
            </Button>
          )}
          {showStickySwap && (
            <Button variant="exchange" size="lg" onClick={() => setIsSwapModalOpen(true)} className="w-full">
              <ArrowLeftRight className="w-4 h-4 mr-2" />
              <span>Propose a swap</span>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
