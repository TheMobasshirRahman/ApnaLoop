import { Auction, Bid, Listing } from '@/types/marketplace';
import { MOCK_USERS } from '@/lib/mockData';
import { ListingsService } from './listings.service';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export const AuctionsService = {
  async getLiveAuctions(userCoords?: { latitude: number; longitude: number }): Promise<Listing[]> {
    const listings = await ListingsService.getListings({
      listingType: 'AUCTION',
      userCoords,
    });
    return listings.filter((l) => l.auction && l.auction.status === 'ACTIVE');
  },

  async getAuctionById(auctionId: string): Promise<{ auction: Auction; listing: Listing } | null> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('auctions')
        .select(
          '*, bids(*, bidder:profiles(*)), listing:listings(*, category:categories(*), seller:profiles!listings_seller_id_fkey(*), images:listing_images(*))'
        )
        .or(`id.eq.${auctionId},listing_id.eq.${auctionId}`)
        .order('created_at', { foreignTable: 'bids', ascending: false })
        .maybeSingle();

      if (error) throw new Error(`Failed to load auction: ${error.message}`);
      if (!data) return null;

      const { listing: listingRow, ...auctionFields } = data as any;
      const auction = auctionFields as Auction;
      const listing = { ...listingRow, auction } as Listing;
      return { auction, listing };
    }

    // ---- Mock/demo path ----
    const listings = await ListingsService.getListings();
    for (const l of listings) {
      if (l.auction && (l.auction.id === auctionId || l.id === auctionId)) {
        return { auction: l.auction, listing: l };
      }
    }
    return null;
  },

  async placeBid(
    auctionId: string,
    amount: number,
    bidderId = 'user-1'
  ): Promise<{ success: boolean; error?: string; newPrice?: number; bid?: Bid }> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();

      // Enforcement lives entirely in the place_bid_atomic RPC (row-locked
      // transaction: open/expiry check, self-bid check, min-increment check,
      // anti-sniping extension) — this call is the only write path; nothing
      // client-side is trusted for the actual bid decision.
      const { data, error } = await supabase.rpc('place_bid_atomic', {
        p_auction_id: auctionId,
        p_bidder_id: bidderId,
        p_amount: amount,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      const result = data as { success: boolean; error?: string; new_price?: number };
      if (!result.success) {
        return { success: false, error: result.error || 'Bid was rejected' };
      }

      // The RPC returns the new price but not the inserted bid row itself —
      // fetch the real, DB-generated row (id/timestamp/bidder) rather than
      // fabricating one, so the UI's optimistic bid-history entry is genuine.
      const { data: bidRow } = await supabase
        .from('bids')
        .select('*, bidder:profiles(*)')
        .eq('auction_id', auctionId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      return {
        success: true,
        newPrice: result.new_price,
        bid: (bidRow as Bid) || undefined,
      };
    }

    // ---- Mock/demo path ----
    const data = await this.getAuctionById(auctionId);
    if (!data) return { success: false, error: 'Auction not found' };

    const { auction, listing } = data;

    if (auction.status !== 'ACTIVE') {
      return { success: false, error: 'This auction has ended' };
    }

    if (new Date() > new Date(auction.end_time)) {
      auction.status = 'ENDED';
      return { success: false, error: 'This auction has expired' };
    }

    if (auction.seller_id === bidderId) {
      return { success: false, error: 'Sellers are not permitted to bid on their own listings' };
    }

    const minBid = auction.bid_count === 0 ? auction.starting_price : auction.current_price + auction.min_bid_increment;
    if (amount < minBid) {
      return { success: false, error: `Bid must be at least ₹${minBid}` };
    }

    const bidder = MOCK_USERS[bidderId] || MOCK_USERS['user-1'];

    const newBid: Bid = {
      id: `bid-${Date.now()}`,
      auction_id: auction.id,
      bidder_id: bidderId,
      amount,
      created_at: new Date().toISOString(),
      bidder: bidder,
    };

    auction.current_price = amount;
    auction.winner_id = bidderId;
    auction.winner = bidder;
    auction.bid_count += 1;
    auction.bids = [newBid, ...(auction.bids || [])];
    listing.price = amount;

    return {
      success: true,
      newPrice: amount,
      bid: newBid,
    };
  },
};
