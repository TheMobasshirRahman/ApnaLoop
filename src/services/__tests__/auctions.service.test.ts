import { describe, it, expect, vi } from 'vitest';
import { AuctionsService } from '@/services/auctions.service';

// Forces the mock/demo path regardless of the environment vitest runs in —
// this suite exercises the same bid-validation business rules the real
// place_bid_atomic Postgres RPC enforces (self-bid rejection, minimum
// increment), as a stand-in since Vitest can't call a live Postgres function
// without a real database connection (see Phase 1 report: "what remains
// unverified"). Vitest hoists vi.mock calls above imports, so this still
// takes effect for the AuctionsService import above.
vi.mock('@/lib/supabase/client', () => ({
  isSupabaseConfigured: () => false,
  isMockModeForced: () => true,
  createClient: () => {
    throw new Error('createClient should not be called in mock mode');
  },
}));

describe('AuctionsService.placeBid (mock-path bid validation)', () => {
  it('rejects a bid below the minimum required amount', async () => {
    const res = await AuctionsService.placeBid('auc-1', 1, 'user-2');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/at least/i);
  });

  it('rejects the seller bidding on their own auction', async () => {
    // auc-1 / list-3 (Keychron keyboard) is seeded with seller_id 'user-3'.
    const res = await AuctionsService.placeBid('auc-1', 999999, 'user-3');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/own listing|own auction/i);
  });

  it('accepts a valid bid above the current price plus minimum increment', async () => {
    const res = await AuctionsService.placeBid('auc-1', 100000, 'user-2');
    expect(res.success).toBe(true);
    expect(res.newPrice).toBe(100000);
    expect(res.bid?.bidder_id).toBe('user-2');
  });

  it('returns an error for a non-existent auction', async () => {
    const res = await AuctionsService.placeBid('does-not-exist', 500, 'user-2');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/not found/i);
  });
});
