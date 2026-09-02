import { Review } from '@/types/marketplace';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export const ReviewsService = {
  async getReviewsForUser(userId: string): Promise<Review[]> {
    if (!isSupabaseConfigured()) return [];
    const supabase = createClient();
    const { data, error } = await supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
      .eq('reviewee_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to load reviews: ${error.message}`);
    return (data as Review[]) || [];
  },

  /** Mirrors the can_review() Postgres function used as the actual enforcement
   *  point on the reviews INSERT policy — this call is only for UI gating
   *  (whether to show the "Leave a Review" button), never trusted alone. */
  async canReview(reviewerId: string, revieweeId: string, listingId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false;
    const supabase = createClient();
    const { data, error } = await supabase.rpc('can_review', {
      p_reviewer_id: reviewerId,
      p_reviewee_id: revieweeId,
      p_listing_id: listingId,
    });
    if (error) return false;
    return Boolean(data);
  },

  async submitReview(params: {
    reviewerId: string;
    revieweeId: string;
    listingId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    if (!isSupabaseConfigured()) throw new Error('Reviews require a connected Supabase project.');
    const supabase = createClient();
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        reviewer_id: params.reviewerId,
        reviewee_id: params.revieweeId,
        listing_id: params.listingId,
        rating: params.rating,
        comment: params.comment,
      })
      .select('*, reviewer:profiles!reviews_reviewer_id_fkey(*)')
      .single();

    // A failure here is most often the RLS/can_review() gate rejecting an
    // ineligible review — surface the DB's message rather than a generic one.
    if (error || !data) throw new Error(error?.message || 'Failed to submit review.');
    return data as Review;
  },

  /** Lets a seller mark their own SELL listing completed with a specific
   *  buyer — the trigger for that pair becoming review-eligible. */
  async markListingCompleted(listingId: string, sellerId: string, completedWithUserId: string): Promise<void> {
    if (!isSupabaseConfigured()) throw new Error('Requires a connected Supabase project.');
    const supabase = createClient();
    const { error } = await supabase
      .from('listings')
      .update({ completed_with_user_id: completedWithUserId, status: 'SOLD' })
      .eq('id', listingId)
      .eq('seller_id', sellerId);

    if (error) throw new Error(`Failed to mark listing completed: ${error.message}`);
  },
};
